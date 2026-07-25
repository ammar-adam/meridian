'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { resolveApiFundContext } from '@/lib/fund-profile'
import { buildMemoMeta, writeMemoMetaToSession } from '@/lib/memo-context'
import { getMemoLibrary } from '@/lib/memo-library'
import {
  findExistingBrief,
  runMemoPipeline,
  fetchScrapePreview,
  prefetchResearch,
  resolveEffectiveResearchMode,
  urlsMatchForPrefetch,
} from '@/lib/memo-pipeline'
import { buildInstantResearch } from '@/lib/instant-research'
import { normalizeResearchResult } from '@/lib/research-passes'
import { buildDraftMemoFromScrape, MEMO_GENERATING_KEY, MEMO_PENDING_BRIEF_KEY } from '@/lib/memo-draft'
import { formatBriefAge } from '@/lib/cost-estimate'
import { RESEARCH_MODES } from '@/lib/research-mode'
import BriefPreview from '@/components/brief-preview'
import IntakeDropzone from '@/components/intake-dropzone'
import WorkspacePage, { WorkspaceSection } from '@/components/workspace-page'
import { learningAppliedMessage } from '@/lib/learning-preview'
import { normalizeUrl, extractDomain } from '@/lib/url-utils'
import { validateBriefUrl } from '@/lib/brief-url'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableRow,
} from '@/components/ui/table'

const STEPS = [
  { id: 'scrape', label: 'Scrape' },
  { id: 'research', label: 'Research' },
  { id: 'generate', label: 'Generate' },
]

const SLOW_THRESHOLD_MS = 60_000

function formatElapsed(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return m > 0 ? `${m}m ${s}s` : `${s}s`
}

function stepProgress(stepStatus) {
  const done = STEPS.filter(s => stepStatus[s.id] === 'done').length
  const active = STEPS.some(s => stepStatus[s.id] === 'active')
  const base = (done / STEPS.length) * 100
  return active && done < STEPS.length ? Math.min(base + 8, 95) : base
}

function buildProvisionalMemoId(scraped, url) {
  const domain = scraped?.domain || extractDomain(url)
  const slug = (scraped?.ogTitle || domain || 'memo')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .slice(0, 40)
  return `${slug}_${Date.now()}`
}

export default function GenerateWorkspace() {
  const searchParams = useSearchParams()
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [stepStatus, setStepStatus] = useState({})
  const [error, setError] = useState('')
  const [slowWarning, setSlowWarning] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [library, setLibrary] = useState([])
  const [pendingAutogen, setPendingAutogen] = useState(false)
  const [existingBrief, setExistingBrief] = useState(null)
  const [learningNote, setLearningNote] = useState('')
  const [researchMode, setResearchMode] = useState('auto')
  const [apiHealth, setApiHealth] = useState(null)
  const [previewScraped, setPreviewScraped] = useState(null)
  const [scrapedCache, setScrapedCache] = useState(null)
  const [needsDomainHint, setNeedsDomainHint] = useState(null)
  const [cachedResearch, setCachedResearch] = useState(null)
  const router = useRouter()
  const abortRef = useRef(null)
  const timerRef = useRef(null)
  const previewAbortRef = useRef(null)
  const prefetchRef = useRef({ url: '', mode: '', research: null })
  const submittingRef = useRef(false)

  const urlValidation = url.trim() ? validateBriefUrl(url) : null
  const urlInvalid = urlValidation && !urlValidation.ok
  const displayUrlError = error || (urlInvalid ? urlValidation.message : '')

  useEffect(() => {
    const q = searchParams.get('url')
    const name = searchParams.get('name')
    const needsDomain = searchParams.get('needsDomain') === '1'
    if (q) setUrl(q)
    if (needsDomain && name) {
      setNeedsDomainHint({
        name,
        founder: searchParams.get('founder') || '',
      })
      setPendingAutogen(false)
      return
    }
    setNeedsDomainHint(null)
    if (q && searchParams.get('autogen') === '1') setPendingAutogen(true)
  }, [searchParams])

  useEffect(() => {
    const fundId = resolveApiFundContext().id || 'guest'
    setExistingBrief(url.trim() ? findExistingBrief(url, fundId) : null)
    setPreviewScraped(null)
    setScrapedCache(null)
    setCachedResearch(null)
    prefetchRef.current = { url: '', mode: '', research: null }

    if (!url.trim()) return undefined
    const domain = extractDomain(url)
    if (!domain) return undefined

    const ctrl = new AbortController()
    fetch(`/api/research-cache?domain=${encodeURIComponent(domain)}`, { signal: ctrl.signal })
      .then(r => r.json())
      .then(data => {
        if (data?.cached && data.sections?.length) setCachedResearch(data)
      })
      .catch(() => {})
    return () => ctrl.abort()
  }, [url])

  useEffect(() => { setLibrary(getMemoLibrary()) }, [])

  useEffect(() => {
    fetch('/api/health').then(r => r.json()).then(setApiHealth).catch(() => {})
  }, [])

  useEffect(() => {
    if (!url.trim() || loading) return undefined
    const t = setTimeout(async () => {
      previewAbortRef.current?.abort()
      previewAbortRef.current = new AbortController()
      const signal = previewAbortRef.current.signal
      try {
        const scraped = await fetchScrapePreview(url, signal)
        if (signal.aborted) return
        setPreviewScraped(scraped)
        setScrapedCache(scraped)
        const eff = resolveEffectiveResearchMode(researchMode, scraped)
        if (eff === 'instant') {
          prefetchRef.current = {
            url,
            mode: eff,
            research: normalizeResearchResult(buildInstantResearch(scraped)),
          }
          return
        }
        const researchResult = await prefetchResearch(url, eff, signal, scraped)
        if (signal.aborted) return
        prefetchRef.current = { url, mode: eff, research: researchResult }
      } catch (err) {
        if (err.name !== 'AbortError') prefetchRef.current = { url: '', mode: '', research: null }
      }
    }, 500)
    return () => {
      clearTimeout(t)
      previewAbortRef.current?.abort()
    }
  }, [url, researchMode, loading])

  useEffect(() => {
    if (!loading) {
      setElapsed(0)
      setSlowWarning(false)
      if (timerRef.current) clearInterval(timerRef.current)
      return
    }
    const start = Date.now()
    timerRef.current = setInterval(() => {
      const secs = Math.floor((Date.now() - start) / 1000)
      setElapsed(secs)
      if (secs * 1000 >= SLOW_THRESHOLD_MS) setSlowWarning(true)
    }, 1000)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [loading])

  const viewMemo = useCallback((id) => {
    const entry = getMemoLibrary().find(e => e.id === id)
    if (!entry) return
    sessionStorage.setItem('memoData', JSON.stringify(entry.data))
    sessionStorage.setItem('memoSource', 'library')
    sessionStorage.setItem('memoId', entry.id)
    sessionStorage.removeItem('qualityGate')
    router.push('/memo')
  }, [router])

  const runPipeline = useCallback(async (forceRegenerate = false, { deep = false, retryResearch = false } = {}) => {
    const validated = validateBriefUrl(url)
    if (!validated.ok) {
      setError(validated.message)
      return
    }
    if (submittingRef.current) return

    const targetUrl = validated.url
    const mode = deep ? 'deep' : researchMode
    // Auto/Quick paint Instant first — Perplexity only required for Deep.
    const perplexityRequired = mode === 'deep'

    if (apiHealth && !apiHealth.features?.aiGeneration) {
      setError('API keys not configured — add ANTHROPIC_API_KEY to .env.local')
      return
    }
    if (apiHealth && perplexityRequired && !apiHealth.features?.deepResearch) {
      setError('PERPLEXITY_API_KEY required for Deep research — or use Auto/Instant')
      return
    }

    const fundContext = resolveApiFundContext()
    const tid = fundContext.trackingId || 'guest'

    abortRef.current = new AbortController()
    submittingRef.current = true
    setLoading(true)
    setError('')
    setSlowWarning(false)
    setElapsed(0)
    setStepStatus({ scrape: 'active', research: 'pending', generate: 'pending' })
    setLearningNote(learningAppliedMessage(tid) || '')

    let sourceContext = null
    try {
      const raw = sessionStorage.getItem('meridian_source_context')
      if (raw) sourceContext = JSON.parse(raw)
    } catch { /* ignore */ }

    let scraped = scrapedCache
    try {
      if (!scraped || retryResearch) {
        scraped = await fetchScrapePreview(targetUrl, abortRef.current.signal)
        setPreviewScraped(scraped)
        setScrapedCache(scraped)
      }
      setStepStatus({ scrape: 'done', research: 'active', generate: 'pending' })

      writeMemoMetaToSession(buildMemoMeta({
        url: targetUrl,
        searchThesis: sourceContext?.thesis,
      }))

      const effectiveMode = resolveEffectiveResearchMode(mode, scraped)

      // Magic path: paint Instant memo immediately after scrape (~2s).
      // Skip waiting for Perplexity before navigation — Instant research is sync.
      if (effectiveMode !== 'deep') {
        const instantResearch = buildInstantResearch(scraped)
        const draft = buildDraftMemoFromScrape(scraped, fundContext)
        const memoId = buildProvisionalMemoId(scraped, targetUrl)
        sessionStorage.setItem('memoData', JSON.stringify(draft))
        sessionStorage.setItem('memoId', memoId)
        sessionStorage.removeItem('qualityGate')
        sessionStorage.setItem('memoSource', 'generating')
        sessionStorage.setItem(MEMO_PENDING_BRIEF_KEY, JSON.stringify({
          url: targetUrl,
          research: instantResearch,
          researchPasses: [],
          scraped,
          fundContext,
          sourceContext,
          forceRegenerate,
          researchMode: 'instant',
          memoId,
        }))
        sessionStorage.setItem(MEMO_GENERATING_KEY, '1')
        router.push('/memo?generating=1')
        setLoading(false)
        setStepStatus({})
        return
      }

      const prefetched = urlsMatchForPrefetch(targetUrl, prefetchRef.current.url)
        && prefetchRef.current.mode === effectiveMode
        ? prefetchRef.current.research
        : null

      const { memoData, qualityGate, memoId } = await runMemoPipeline({
        url: targetUrl,
        fundContext,
        sourceContext,
        signal: abortRef.current.signal,
        forceRegenerate,
        researchMode: 'deep',
        scraped,
        retryResearch,
        prefetchedResearch: prefetched,
        onStep: (id, status) => setStepStatus(s => ({ ...s, [id]: status })),
      })
      sessionStorage.setItem('memoData', JSON.stringify(memoData))
      sessionStorage.setItem('qualityGate', JSON.stringify(qualityGate))
      sessionStorage.setItem('memoSource', 'pipeline')
      sessionStorage.setItem('memoId', memoId)
      router.push('/memo')
    } catch (err) {
      if (err.canRetryResearch && err.scraped) {
        setScrapedCache(err.scraped)
        setPreviewScraped(err.scraped)
        setError(`${err.message} — you can retry research without re-scraping.`)
      } else if (err.failedStep) {
        setError(`${err.message} (failed at ${err.failedStep})`)
      } else if (err.message === 'fetch failed' || err.message?.includes('Failed to fetch')) {
        setError('Could not reach that website — check the URL and try again')
      } else {
        setError(err.name === 'AbortError' ? 'Cancelled.' : err.message || 'Failed')
      }
      setLoading(false)
      if (!err.canRetryResearch) setStepStatus({})
    } finally {
      submittingRef.current = false
      abortRef.current = null
    }
  }, [router, url, apiHealth, researchMode, scrapedCache, previewScraped])

  useEffect(() => {
    if (!pendingAutogen || !url.trim() || loading) return
    const validated = validateBriefUrl(url)
    if (!validated.ok) {
      setPendingAutogen(false)
      setError('Add a company website (e.g. company.com) before generating a brief.')
      return
    }
    const fundId = resolveApiFundContext().id || 'guest'
    const existing = findExistingBrief(url, fundId)
    if (existing) {
      setPendingAutogen(false)
      viewMemo(existing.id)
      return
    }
    setPendingAutogen(false)
    const t = setTimeout(() => runPipeline(false), 400)
    return () => clearTimeout(t)
  }, [pendingAutogen, url, loading, runPipeline, viewMemo])

  async function handleGenerate(e) {
    e.preventDefault()
    await runPipeline(false)
  }

  const progress = stepProgress(stepStatus)

  return (
    <>
      <Dialog open={loading} onOpenChange={(open) => {
        if (!open) {
          abortRef.current?.abort()
          setLoading(false)
          setStepStatus({})
        }
      }}>
        <DialogContent className="sm:max-w-md" onPointerDownOutside={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle className="text-[14px]">Building fund-native brief</DialogTitle>
            <DialogDescription className="font-mono text-[11px]">
              {formatElapsed(elapsed)}
            </DialogDescription>
          </DialogHeader>
          <div className="h-1 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <ul className="space-y-2">
            {STEPS.map(step => {
              const status = stepStatus[step.id]
              return (
                <li key={step.id} className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
                  <span className={status === 'done' ? 'text-primary' : status === 'active' ? 'text-foreground' : ''}>
                    {status === 'done' ? '✓' : status === 'active' ? '…' : '·'}
                  </span>
                  <span className={status === 'active' ? 'text-foreground' : ''}>{step.label}</span>
                </li>
              )
            })}
          </ul>
          {stepStatus.generate === 'active' && (
            <p className="rounded-md border bg-muted/50 px-3 py-2 text-[11px] text-muted-foreground">
              Drafting the thesis band against your fund mandate.
            </p>
          )}
          {learningNote && stepStatus.generate === 'active' && (
            <p className="rounded-md border border-primary/20 bg-primary/5 px-3 py-2 text-[11px] text-primary">
              {learningNote}
            </p>
          )}
          {slowWarning && (
            <Alert>
              <AlertDescription className="text-[12px]">
                {researchMode === 'deep'
                  ? 'Deep research can take 3–5 minutes. Switch to Auto/Quick or cancel.'
                  : 'Still working — research may be running ahead of generate.'}
              </AlertDescription>
            </Alert>
          )}
          <Button
            variant="outline"
            className="w-full"
            onClick={() => {
              abortRef.current?.abort()
              setLoading(false)
              setStepStatus({})
            }}
          >
            Cancel
          </Button>
        </DialogContent>
      </Dialog>

      <WorkspacePage width="narrow">
        {apiHealth && !apiHealth.features?.aiGeneration && (
          <Alert variant="destructive" className="mb-4">
            <AlertTitle>API key missing</AlertTitle>
            <AlertDescription>
              Configure ANTHROPIC_API_KEY in `.env.local` before generating briefs.
            </AlertDescription>
          </Alert>
        )}

        <WorkspaceSection title="Company URL" panel>
          {needsDomainHint && (
            <Alert className="mb-4">
              <AlertTitle>Add a website for {needsDomainHint.name}</AlertTitle>
              <AlertDescription>
                {needsDomainHint.founder
                  ? `Founder ${needsDomainHint.founder} is on file — need a live domain to brief.`
                  : 'This company needs a live domain before Meridian can build a brief.'}
              </AlertDescription>
            </Alert>
          )}
          {cachedResearch?.sections?.length > 0 && !loading && (
            <Alert className="mb-4">
              <AlertDescription>
                Cached research ready ({cachedResearch.sections.length} sections) — warm start.
              </AlertDescription>
            </Alert>
          )}
          <form id="generate-form" onSubmit={handleGenerate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="company-url" className="sr-only">Company URL</Label>
              <Input
                id="company-url"
                type="text"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value)
                  if (error) setError('')
                }}
                placeholder="company.com"
                disabled={loading}
                className={displayUrlError ? 'border-destructive focus-visible:ring-destructive' : ''}
              />
              {displayUrlError && (
                <p className="text-[12px] text-destructive">{displayUrlError}</p>
              )}
            </div>
            <IntakeDropzone
              compact
              onIntake={(payload) => {
                if (payload.kind === 'company_urls') {
                  if (payload.companyUrls.length > 1) {
                    sessionStorage.setItem('meridian_batch_urls', JSON.stringify(payload.companyUrls))
                    router.push('/lists')
                    return
                  }
                  setUrl(payload.companyUrls[0])
                  return
                }
                if (payload.kind === 'pipeline' && payload.pipeline?.length > 1) {
                  const urls = payload.pipeline.map(c => c.url || (c.domain ? `https://${c.domain}` : '')).filter(Boolean)
                  sessionStorage.setItem('meridian_batch_urls', JSON.stringify(urls))
                  router.push('/lists')
                  return
                }
                if (payload.kind === 'company_url') {
                  setUrl(payload.companyUrls[0])
                  return
                }
                if (payload.kind === 'pipeline' && payload.pipeline?.[0]) {
                  const c = payload.pipeline[0]
                  setUrl(c.url || (c.domain ? `https://${c.domain}` : ''))
                }
              }}
              hint="Or drop a URL, .vcf, or pasted list"
            />
            <Tabs value={researchMode} onValueChange={setResearchMode}>
              <TabsList className="h-8 w-full justify-start">
                {Object.values(RESEARCH_MODES).map(m => (
                  <TabsTrigger
                    key={m.id}
                    value={m.id}
                    disabled={loading}
                    title={m.hint}
                    className="h-7 flex-1 px-2 text-[12px]"
                  >
                    {m.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            {previewScraped && (
              <BriefPreview
                scraped={previewScraped}
                loading={loading}
                researchMode={researchMode}
              />
            )}
            <Button type="submit" disabled={loading || !url.trim()} className="w-full">
              {loading ? 'Running…' : 'Generate brief'}
            </Button>
          </form>

          {existingBrief && !loading && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
              <p className="text-[13px] text-muted-foreground">
                Brief saved {formatBriefAge(existingBrief.savedAt)}
              </p>
              <div className="flex gap-1.5">
                <Button type="button" size="sm" variant="outline" onClick={() => viewMemo(existingBrief.id)}>
                  Open
                </Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => runPipeline(true)}>
                  Regenerate
                </Button>
              </div>
            </div>
          )}
        </WorkspaceSection>

        {error && !loading && (
          <div className="mt-4 space-y-2">
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
            {error.includes('retry research') && (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => { setError(''); runPipeline(false, { retryResearch: true }) }}
              >
                Retry research only
              </Button>
            )}
            {error.includes('timed out') && researchMode !== 'deep' && (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => { setError(''); runPipeline(false, { deep: true }) }}
              >
                Retry with Deep research (~5 min)
              </Button>
            )}
          </div>
        )}

        {library.length > 0 && (
          <WorkspaceSection
            title="Recent briefs"
            description="Continue reviewing or open the full library"
            actions={
              <Button asChild size="sm" variant="ghost">
                <Link href="/library">View all</Link>
              </Button>
            }
          >
            <div className="overflow-hidden rounded-lg border bg-card">
              <Table>
                <TableBody>
                  {library.slice(0, 5).map(entry => (
                    <TableRow
                      key={entry.id}
                      className="cursor-pointer"
                      onClick={() => viewMemo(entry.id)}
                    >
                      <TableCell className="font-medium">{entry.companyName}</TableCell>
                      <TableCell className="text-muted-foreground">{entry.round}</TableCell>
                      <TableCell>
                        {entry.outcome ? (
                          <Badge variant="outline" className="capitalize text-[10px]">
                            {entry.outcome}
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="text-[10px]">Review</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </WorkspaceSection>
        )}
      </WorkspacePage>
    </>
  )
}
