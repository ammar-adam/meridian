'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useState } from 'react'
import WorkspaceShell from '@/components/workspace-shell'
import WorkspacePage, { WorkspaceSection } from '@/components/workspace-page'
import PageLoader from '@/components/page-loader'
import { getFundProfile, getActiveStrategy, setActiveFundId } from '@/lib/fund-profile'
import { MERIDIAN_VENTURES, seedDemoFunds } from '@/lib/fund-seeds'
import { markWelcomeDone } from '@/lib/onboarding'

function StatusRow({ ok, label, detail, action }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b py-3 last:border-0" style={{ borderColor: 'var(--m-border)' }}>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span
            className={`inline-block h-2 w-2 shrink-0 rounded-full ${ok ? 'bg-[color:var(--m-accent)]' : ok === false ? 'bg-amber-400' : 'bg-[color:var(--m-muted-2)]'}`}
            aria-hidden
          />
          <span className="text-[14px] font-medium text-[color:var(--m-text)]">{label}</span>
        </div>
        {detail && <p className="mt-1 pl-4 text-[13px] leading-relaxed" style={{ color: 'var(--m-muted)' }}>{detail}</p>}
      </div>
      {action}
    </div>
  )
}

function Beat({ n, title, detail, href, hrefLabel }) {
  return (
    <li className="flex gap-3 text-[14px]">
      <span className="font-mono text-[11px] text-zinc-400">{String(n).padStart(2, '0')}</span>
      <div>
        <div className="font-medium text-[color:var(--m-text)]">{title}</div>
        <div className="mt-0.5 text-[13px]" style={{ color: 'var(--m-muted)' }}>{detail}</div>
        {href && (
          <Link href={href} className="mt-1 inline-block text-[13px] font-medium text-[color:var(--m-accent)] hover:underline">
            {hrefLabel || 'Open →'}
          </Link>
        )}
      </div>
    </li>
  )
}

export default function DemoPage() {
  const [health, setHealth] = useState(null)
  const [benchmark, setBenchmark] = useState(null)
  const [corpus, setCorpus] = useState(null)
  const [fund, setFund] = useState(null)
  const [warming, setWarming] = useState(false)
  const [warmMsg, setWarmMsg] = useState('')

  const refreshLocal = useCallback(() => {
    setFund(getFundProfile())
  }, [])

  const loadRemote = useCallback(async () => {
    const [h, b, c] = await Promise.all([
      fetch('/api/health').then(r => r.json()).catch(() => null),
      fetch('/api/benchmark').then(r => r.json()).catch(() => null),
      fetch('/api/corpus').then(r => (r.ok ? r.json() : null)).catch(() => null),
    ])
    setHealth(h)
    setBenchmark(b?.enabled ? b : null)
    setCorpus(c?.ok ? c : (b?.stats?.companyRecords != null ? {
      ok: true,
      companyRecords: b.stats.companyRecords,
      via: 'benchmark',
    } : null))
  }, [])

  useEffect(() => {
    // Demo kit loads Meridian Ventures — never auto-seeded for normal visitors.
    seedDemoFunds({ activateId: MERIDIAN_VENTURES.id })
    markWelcomeDone()
    refreshLocal()
    loadRemote()
    window.addEventListener('meridian-context-change', refreshLocal)
    return () => window.removeEventListener('meridian-context-change', refreshLocal)
  }, [refreshLocal, loadRemote])

  async function warmCorpus() {
    setWarming(true)
    setWarmMsg('Pumping corpus (30–90s)…')
    try {
      let res = await fetch('/api/corpus?force=1')
      if (!res.ok) res = await fetch('/api/pilot')
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      const records = data.companyRecords ?? data.headlineMetrics?.companyRecords ?? data.bulkFill?.after
      setCorpus(data.ok || data.headlineMetrics ? {
        ok: true,
        companyRecords: records,
        delta: data.delta ?? data.bulkFill?.delta,
      } : data)
      setWarmMsg(`Done — ${records ?? '—'} company records (+${data.delta ?? data.bulkFill?.delta ?? 0} this run)`)
      await loadRemote()
    } catch (err) {
      setWarmMsg(err.message || 'Corpus pump failed — try again in a minute')
    } finally {
      setWarming(false)
    }
  }

  function activateMeridianVentures() {
    seedDemoFunds({ activateId: MERIDIAN_VENTURES.id })
    markWelcomeDone()
    setActiveFundId(MERIDIAN_VENTURES.id)
    refreshLocal()
  }

  const strategy = fund ? getActiveStrategy(fund) : null
  const coreOk = health?.features?.aiGeneration
    && health?.features?.deepResearch
    && health?.features?.persistence
  const meridianActive = fund?.id === MERIDIAN_VENTURES.id
  const hasThesis = Boolean(strategy?.thesis?.trim())
  const records = corpus?.companyRecords ?? benchmark?.stats?.companyRecords
  const feedParity = Boolean(benchmark?.feedParity?.feedStats)
  const deployCurrent = feedParity || Boolean(benchmark?.stats?.companyRecords != null)

  const readyCount = useMemo(() => {
    let n = 0
    if (coreOk) n += 1
    if (meridianActive && hasThesis) n += 1
    if (records != null && records >= 200) n += 1
    if (health?.features?.serverPdf) n += 1
    if (deployCurrent) n += 1
    return n
  }, [coreOk, meridianActive, hasThesis, records, health, deployCurrent])

  const demoReady = coreOk && meridianActive && hasThesis && (records == null || records >= 150)

  if (!health) {
    return (
      <WorkspaceShell title="Demo checklist" subtitle="Preflight before you record">
        <PageLoader />
      </WorkspaceShell>
    )
  }

  return (
    <WorkspaceShell
      title="Demo checklist"
      subtitle={demoReady ? 'Ready to record' : 'Fix amber items, then record'}
      actions={(
        <Link href="/flow" className="m-btn-primary m-btn-sm">
          Start on Deal Flow
        </Link>
      )}
    >
      <WorkspacePage width="medium">
        <div className={`mb-6 rounded-xl border px-4 py-3 ${demoReady ? 'border-[color:var(--m-accent-line)] bg-[color:var(--m-accent-soft)]' : 'border-amber-400/30 bg-amber-400/10'}`}>
          <p className={`text-[13px] font-semibold ${demoReady ? 'text-[color:var(--m-accent)]' : 'text-amber-200'}`}>
            {demoReady ? 'Green light — open Deal Flow and hit record.' : `${readyCount}/5 checks passing — see below.`}
          </p>
          <p className="mt-1 text-[13px]" style={{ color: 'var(--m-muted)' }}>
            Staging: {typeof window !== 'undefined' ? window.location.origin : 'https://meridian-stg.vercel.app'}
            {' · '}
            Mentor kit: <code className="rounded bg-white/10 px-1 text-[color:var(--m-muted)]">docs/mentor-send-package.md</code>
          </p>
        </div>

        <WorkspaceSection title="Mentor send" description="Feedback package — vision clear, claims honest.">
          <div className="m-card m-card-pad space-y-3 text-[13px]" style={{ color: 'var(--m-muted)' }}>
            <p style={{ color: 'var(--m-text)' }}>
              We connect school ecosystems to fund mandates — only what we can date and source.
              Deal velocity, with receipts. Coverage densifies where proof is honest; geography
              is a coverage detail, not the brand hook.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>Live: <a className="text-[color:var(--m-accent)] underline" href="https://meridian-stg.vercel.app">meridian-stg.vercel.app</a></li>
              <li>Demo firm: <strong style={{ color: 'var(--m-text)' }}>Meridian Ventures</strong> (fictional)</li>
              <li>Schools infra: <Link href="/schools" className="text-[color:var(--m-accent)] underline">/schools</Link> (scout · emerging · jobs)</li>
              <li>Film plan: <code className="text-[12px]">docs/hype-video-plan.md</code></li>
            </ul>
          </div>
        </WorkspaceSection>

        <WorkspaceSection title="Preflight" description="Run once after pasting env vars on Vercel (or locally in .env.local).">
          <div className="m-card px-4">
            <StatusRow
              ok={coreOk}
              label="Core stack"
              detail={[
                health.features?.aiGeneration ? 'Claude' : 'Claude off',
                health.features?.deepResearch ? 'Perplexity' : 'Perplexity off',
                health.features?.persistence ? 'Database' : 'DATABASE_URL missing',
                health.features?.indexChecks ? 'StartupHub' : 'STARTUPHUB_API_KEY missing',
              ].join(' · ')}
            />
            <StatusRow
              ok={meridianActive && hasThesis}
              label="Meridian Ventures mandate active"
              detail={
                meridianActive && hasThesis
                  ? `${fund.fundName} — campus pre-seed/seed thesis loaded`
                  : meridianActive
                    ? 'Meridian Ventures selected but thesis empty — open Fund settings'
                    : `Active fund is ${fund?.fundName || 'none'} — activate Meridian Ventures for the film narrative`
              }
              action={!meridianActive && (
                <button type="button" onClick={activateMeridianVentures} className="m-btn-secondary m-btn-sm">
                  Activate Meridian Ventures
                </button>
              )}
            />
            <StatusRow
              ok={records == null ? null : records >= 200}
              label="Corpus depth"
              detail={
                records != null
                  ? `${records} company records${records < 200 ? ' — run warm-up below before recording' : ''}`
                  : 'Unknown — warm corpus or open Coverage proof'
              }
              action={(
                <button type="button" onClick={warmCorpus} disabled={warming} className="m-btn-ghost m-btn-sm">
                  {warming ? 'Warming…' : 'Warm corpus'}
                </button>
              )}
            />
            {warmMsg && <p className="pb-3 pl-4 font-mono text-[11px] text-zinc-500">{warmMsg}</p>}
            <StatusRow
              ok={health.features?.serverPdf}
              label="Proof PDF export"
              detail={health.features?.serverPdf ? 'Server PDF on — Flow row actions can download proof packet' : 'MERIDIAN_ENABLE_SERVER_PDF or redeploy needed'}
            />
            <StatusRow
              ok={deployCurrent}
              label="Latest deploy"
              detail={
                deployCurrent
                  ? 'feedParity + /api/corpus live — benchmark matches Flow digest'
                  : !feedParity && corpus == null
                    ? 'Prod lagging main — push/redeploy, then re-run warm corpus'
                    : !feedParity
                      ? 'feedParity missing from /api/benchmark'
                      : '/api/corpus not deployed yet'
              }
              action={(
                <button type="button" onClick={loadRemote} className="m-btn-ghost m-btn-sm">
                  Re-check
                </button>
              )}
            />
            <StatusRow
              ok={health.features?.auth ? true : null}
              label="Clerk (optional polish)"
              detail={
                health.features?.auth
                  ? 'Live keys — no dev banner'
                  : 'pk_test is fine for demo; pk_live removes the yellow dev banner'
              }
            />
          </div>
        </WorkspaceSection>

        <WorkspaceSection title="Film beat sheet" description="Working product on staging — then product close + long-run manifesto. See docs/hype-video-plan.md.">
          <ol className="space-y-3">
            <Beat
              n={1}
              title="Welcome — claim Meridian Ventures"
              detail="Or use this kit (already claimed). Firm type + name — never Panache as the hero."
              href="/welcome?next=/flow"
              hrefLabel="Open Welcome →"
            />
            <Beat
              n={2}
              title="Schools glance"
              detail="Registry / Scout — campus ecosystems with dated sources. Don’t narrate Tier-1 as the product."
              href="/schools"
              hrefLabel="Open Schools →"
            />
            <Beat
              n={3}
              title="Deal Flow — mandate watch"
              detail="Meridian Ventures active. Filter Community. Point at founders + provenance badges."
              href="/flow"
              hrefLabel="Open Deal Flow →"
            />
            <Beat
              n={4}
              title="Brief close"
              detail="Brief on a domain-ready row. Talk over thesis-band drafting. Hold the one-pager (~10s product close)."
              href="/flow"
            />
            <Beat
              n={5}
              title="Long-run manifesto (~5s VO)"
              detail="Failed / former founders → VC talent programs — vision only, no fake talent UI."
              href="/pilot"
              hrefLabel="Optional: Coverage proof →"
            />
          </ol>
        </WorkspaceSection>

        <WorkspaceSection title="Env vars (minimum)" description="Paste on Vercel → Settings → Environment Variables → redeploy.">
          <pre className="overflow-x-auto rounded-lg border border-[color:var(--m-border)] bg-black/60 p-4 font-mono text-[12px] leading-relaxed text-[color:var(--m-accent)]">
{`DATABASE_URL=postgresql://...
ANTHROPIC_API_KEY=sk-ant-...
PERPLEXITY_API_KEY=pplx-...
STARTUPHUB_API_KEY=...

# Optional — cleaner demo
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_...
CLERK_SECRET_KEY=sk_live_...
HUNTER_API_KEY=...          # Flow email enrich button
CRON_SECRET=...             # operator curls only`}
          </pre>
          <p className="mt-3 text-[13px]" style={{ color: 'var(--m-muted)' }}>
            Copy template: <code className="rounded bg-white/10 px-1 text-[color:var(--m-muted)]">.env.demo</code> in repo root.
            Terminal: <code className="rounded bg-white/10 px-1 text-[color:var(--m-muted)]">npm run debate</code> (must avg ≥ 7) ·{' '}
            <code className="rounded bg-white/10 px-1 text-[color:var(--m-muted)]">./scripts/demo-preflight.sh</code>
          </p>
        </WorkspaceSection>

        <WorkspaceSection title="Honest numbers" description="Say what is measured; do not over-claim.">
          <ul className="list-disc space-y-2 pl-5 text-[13px]" style={{ color: 'var(--m-muted)' }}>
            <li>Community-sourced companies with founder lines and cohort provenance — not a full national registry.</li>
            <li>Verified index misses are checkable rows in Coverage proof — cite the count on screen, not a round marketing number.</li>
            <li>Corpus is growing via school coverage + incubators — say &quot;live corpus, measured daily&quot; not &quot;we have PitchBook.&quot;</li>
            <li>Do not open Team or claim EverTrace / WHOIS / Corporations Canada live coverage.</li>
            <li>Do not sell talent placement / fellowships as shipped product.</li>
          </ul>
        </WorkspaceSection>

        <WorkspaceSection title="Reset browser state (optional)" description="If a prior demo left the wrong fund or empty Flow.">
          <p className="text-[13px]" style={{ color: 'var(--m-muted)' }}>
            DevTools → Application → Local Storage → clear <code className="rounded bg-white/10 px-1 text-[color:var(--m-muted)]">meridian_funds_store</code>
            {' '}and reload this page — Meridian Ventures re-seeds for the demo kit. Normal visitors still Sign in via{' '}
            <Link href="/welcome" className="text-[color:var(--m-accent)] underline">/welcome</Link>.
          </p>
        </WorkspaceSection>
      </WorkspacePage>
    </WorkspaceShell>
  )
}
