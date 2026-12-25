import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  isSourceRegistryEnabled,
  listActiveSources,
  upsertSource,
  upsertSources,
  markSourceRun,
  recordIngestionRun,
  normalizeCadence,
} from '@/lib/server/source-registry'
import { visibleTextHash } from '@/lib/server/source-watch'
import { extractEntitiesFromHtml } from '@/lib/server/extractor'
import { recordSighting, upsertPerson, linkPersonToCompany, countCompanies } from '@/lib/server/company-records'
import { recordObservations } from '@/lib/server/truth-ledger'
import { isStartupHubConfigured } from '@/lib/startuphub'
import { runStartupHubBulk, STARTUPHUB_BULK_QUERIES } from '@/lib/server/startuphub-bulk'

/**
 * Shared ingestion batch (CLI + opportunistic API).
 * Keeps serverless runs small: caller sets limit (2–5 for request-path, 40 for Actions).
 */

const LLM_TYPES = new Set(['university', 'incubator', 'accelerator', 'launch'])

let _seededOnce = false

/** Upsert source-seeds.json into the sources table (idempotent). */
export async function seedSourcesFromBundledFile() {
  if (!isSourceRegistryEnabled()) return { enabled: false }
  try {
    const path = join(process.cwd(), 'lib/sourcing/source-seeds.json')
    const seeds = JSON.parse(readFileSync(path, 'utf8'))
    if (await upsertSources(seeds)) {
      _seededOnce = true
      return { enabled: true, seeded: seeds.length, failed: 0, total: seeds.length }
    }
    // One bad row fails the whole statement; retry row by row so the rest still land.
    let ok = 0
    let fail = 0
    for (const seed of seeds) {
      const id = await upsertSource(seed)
      if (id) ok += 1
      else fail += 1
    }
    _seededOnce = true
    return { enabled: true, seeded: ok, failed: fail, total: seeds.length }
  } catch (e) {
    console.error('[ingest-batch] seedSources:', e.message)
    return { enabled: true, error: e.message }
  }
}

/**
 * Process up to `limit` stale/never-run LLM sources for a cadence.
 * One source failure never aborts the batch.
 */
export async function runIngestBatch({
  cadence = 'daily',
  limit = 3,
  dryRun = false,
  ignoreHash = false,
} = {}) {
  if (!isSourceRegistryEnabled()) {
    return { enabled: false, reason: 'DATABASE_URL not configured' }
  }

  const norm = normalizeCadence(cadence)
  const startedAt = new Date().toISOString()
  const errors = []
  let sourcesChecked = 0
  let sourcesSkippedUnchanged = 0
  let sourcesFailed = 0
  let newSightings = 0
  let extractedTotal = 0

  // Ensure seeds exist at least once per cold start.
  if (!_seededOnce) {
    await seedSourcesFromBundledFile()
  }

  const sources = await listActiveSources({ cadence: norm, limit: Math.max(limit * 3, limit) })
  const toProcess = sources
    .filter(s => LLM_TYPES.has(s.type) || !s.type)
    .slice(0, limit)

  for (const source of toProcess) {
    sourcesChecked += 1
    try {
      const res = await fetch(source.url, {
        headers: { 'User-Agent': 'MeridianIngest/1.0 (+cohort extraction)' },
        signal: AbortSignal.timeout(20_000),
        redirect: 'follow',
        cache: 'no-store',
      })
      if (!res.ok) {
        sourcesFailed += 1
        const msg = `HTTP ${res.status}`
        errors.push({ url: source.url, error: msg })
        if (!dryRun) await markSourceRun({ url: source.url, error: msg })
        continue
      }

      const html = await res.text()
      const hash = visibleTextHash(html)

      if (!ignoreHash && source.last_hash && source.last_hash === hash) {
        sourcesSkippedUnchanged += 1
        if (!dryRun) await markSourceRun({ url: source.url, hash })
        continue
      }

      if (dryRun) continue

      const { companies, model, skipped, reason } = await extractEntitiesFromHtml(html, {
        url: source.url,
        sourceLabel: source.label || source.id,
      })

      if (skipped) errors.push({ url: source.url, error: reason || 'extract_skipped' })
      extractedTotal += companies.length

      for (const c of companies) {
        const evidence = c.evidence_quote || 'extracted'
        const provenance = c.domain
          ? `${source.label || source.id} · ${evidence}`
          : `${source.label || source.id} · candidate — domain unknown · ${evidence}`

        const result = await recordSighting({
          name: c.name,
          domain: c.domain || undefined,
          sourceType: source.type || 'incubator',
          sourceId: source.id,
          url: source.url,
          cohortDate: c.cohort_date || null,
          provenance,
          geography: c.geography || source.geography || null,
          stage: c.stage || null,
          sectors: c.sectors || null,
          oneLiner: c.one_liner || null,
          raw: { evidence_quote: c.evidence_quote, program: c.program, model, candidate: c.candidate },
        })

        if (result?.inserted) newSightings += 1

        if (result?.companyId) {
          // Keep truth ledger in sync so index checks cover newly ingested rows.
          await recordObservations([{
            name: c.name,
            domain: c.domain || null,
            source: source.type || 'incubator',
            provenance,
            cohortDate: c.cohort_date || null,
          }])
        }

        if (result?.companyId && c.founders?.length) {
          for (const founder of c.founders) {
            const personId = await upsertPerson({ name: founder })
            if (personId) await linkPersonToCompany(result.companyId, personId, 'founder')
          }
        }
      }

      // Keep no hash when extraction was skipped, so the page is retried next run.
      await markSourceRun({ url: source.url, hash: skipped ? null : hash })
    } catch (e) {
      sourcesFailed += 1
      errors.push({ url: source.url, error: e.message })
      if (!dryRun) {
        try { await markSourceRun({ url: source.url, error: e.message }) } catch { /* ignore */ }
      }
    }
  }

  const finishedAt = new Date().toISOString()
  const companyCount = await countCompanies()
  const summary = [
    `cadence=${norm}`,
    `checked=${sourcesChecked}`,
    `unchanged=${sourcesSkippedUnchanged}`,
    `failed=${sourcesFailed}`,
    `extracted=${extractedTotal}`,
    `sightings=${newSightings}`,
    dryRun ? 'dry-run' : null,
  ].filter(Boolean).join(' · ')

  if (!dryRun && sourcesChecked > 0) {
    await recordIngestionRun({
      startedAt,
      finishedAt,
      sourcesChecked,
      newCompanies: companyCount,
      newSightings,
      errors: errors.slice(0, 50),
      summary,
    })
  }

  return {
    enabled: true,
    cadence: norm,
    dryRun,
    sourcesChecked,
    sourcesSkippedUnchanged,
    sourcesFailed,
    extractedTotal,
    newSightings,
    companyCount,
    errors: errors.slice(0, 20),
    summary,
    startedAt,
    finishedAt,
  }
}

/**
 * Opportunistic: seed, StartupHub bulk when below volume target, then LLM scrape.
 * Safe for request-path (pilot/benchmark) — hard-capped per call.
 */
export async function ingestIfStale({ maxAgeHours = 12, limit = 5, volumeTarget = 1500 } = {}) {
  if (!isSourceRegistryEnabled()) return { ran: false, reason: 'disabled' }
  try {
    const seed = await seedSourcesFromBundledFile()
    const before = await countCompanies()
    let startuphub = null

    if ((before ?? 0) < volumeTarget && isStartupHubConfigured()) {
      const hour = new Date().getUTCHours()
      const queryBatch = Math.min(12, Math.max(8, limit * 2))
      const offset = (hour * queryBatch) % STARTUPHUB_BULK_QUERIES.length
      startuphub = await runStartupHubBulk({
        offset,
        queryBatch,
        perQueryLimit: 50,
        delayMs: 200,
      })
    }

    const sources = await listActiveSources({ limit: 20 })
    if (!sources.length) {
      return {
        ran: Boolean(startuphub?.queriesRun),
        reason: startuphub?.queriesRun ? 'startuphub_only' : 'no sources after seed',
        seed,
        startuphub,
        before,
        after: await countCompanies(),
      }
    }

    const now = Date.now()
    const stale = sources.filter((s) => {
      if (!s.last_run_at) return true
      const ageH = (now - new Date(s.last_run_at).getTime()) / 3600000
      return ageH >= maxAgeHours
    })

    let scrape = null
    if (stale.length) {
      scrape = await runIngestBatch({ cadence: 'daily', limit })
    } else if (!startuphub?.queriesRun) {
      return { ran: false, reason: 'fresh', sourceCount: sources.length, seed, before }
    }

    const after = await countCompanies()
    return {
      ran: true,
      seed,
      startuphub,
      before,
      after,
      delta: (after ?? 0) - (before ?? 0),
      ...(scrape || {}),
    }
  } catch (e) {
    console.error('[ingest-batch] ingestIfStale:', e.message)
    return { ran: false, error: e.message }
  }
}
