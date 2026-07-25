'use client'

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import WorkspaceShell from '@/components/workspace-shell'
import WorkspacePage from '@/components/workspace-page'
import PageLoader from '@/components/page-loader'
import SourceTable from '@/components/source-table'
import EmptyState from '@/components/empty-state'
import {
  getFundProfile,
  getActiveStrategy,
  resolveApiFundContext,
  hasFundProfile,
} from '@/lib/fund-profile'
import { findMemoByDomain } from '@/lib/memo-library'
import { resolveDiscoverCompanyUrl } from '@/lib/discover-url'
import { canAutogenBrief, isFlowReady } from '@/lib/flow-quality'
import { buildSourceContext } from '@/lib/source-session'
import {
  upsertWatch,
  getWatchForFund,
  annotateFlowCompanies,
  sortFlowCompanies,
  markSeen,
  flowSummary,
} from '@/lib/mandate-watch'
import FlowDigestCard from '@/components/flow-digest-card'
import { FLOW_SOURCE_FILTERS, filterBySourceType } from '@/lib/source-type'
import { computeFlowFeedStats } from '@/lib/flow-feed-stats'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

function FlowContent() {
  const router = useRouter()
  const [fund, setFund] = useState(null)
  const [watch, setWatch] = useState(null)
  const [companies, setCompanies] = useState(null)
  const [flowMeta, setFlowMeta] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [watching, setWatching] = useState(false)
  const [sourceFilter, setSourceFilter] = useState('all')
  const [briefableOnly, setBriefableOnly] = useState(false)

  const loadContext = useCallback(() => {
    const profile = getFundProfile()
    setFund(profile)
    if (profile) {
      setWatch(getWatchForFund(profile.id))
    } else {
      setWatch(null)
    }
  }, [])

  const loadFlow = useCallback(async () => {
    const fundContext = resolveApiFundContext()
    if (!fundContext?.fundName || fundContext.isGuest) {
      setError('Choose a fund to unlock continuous deal flow.')
      setCompanies(null)
      return
    }

    const profile = getFundProfile()
    const strategy = getActiveStrategy(profile)
    const thesis = getWatchForFund(profile?.id)?.thesis
      || strategy?.thesis
      || fundContext.thesis
      || ''

    if (!thesis.trim()) {
      setError('Add a thesis on Fund settings — Flow watches your mandate.')
      return
    }

    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/flow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ thesis: thesis.trim(), fundContext }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Flow failed')

      const annotated = sortFlowCompanies(
        annotateFlowCompanies(data.companies || [], { fundId: profile.id }),
      )
      setCompanies(annotated)
      setFlowMeta(data.meta || null)
    } catch (err) {
      setError(err.message || 'Failed to load deal flow')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadContext()
    let debounceTimer = null
    const onCtx = () => {
      loadContext()
      // Debounce: firm/vehicle switches + seed events can fire in a burst;
      // one Flow fetch is enough and protects the rate-limit budget.
      if (debounceTimer) clearTimeout(debounceTimer)
      debounceTimer = setTimeout(() => loadFlow(), 180)
    }
    window.addEventListener('meridian-context-change', onCtx)
    window.addEventListener('meridian-flow-change', loadContext)
    return () => {
      if (debounceTimer) clearTimeout(debounceTimer)
      window.removeEventListener('meridian-context-change', onCtx)
      window.removeEventListener('meridian-flow-change', loadContext)
    }
  }, [loadContext, loadFlow])

  useEffect(() => {
    if (hasFundProfile()) loadFlow()
  }, [loadFlow, fund?.id])

  function handleWatch() {
    const profile = getFundProfile()
    const strategy = getActiveStrategy(profile)
    if (!profile || !strategy?.thesis) {
      setError('Configure fund thesis before watching.')
      return
    }
    const w = upsertWatch({
      fundId: profile.id,
      fundName: profile.fundName,
      strategyId: strategy.id,
      strategyName: strategy.name,
      thesis: strategy.thesis,
    })
    setWatch(w)
    setWatching(true)
    // Baseline: everything currently in the feed is "seen" so future cohort adds show as New.
    if (companies?.length) markSeen(profile.id, companies)
    setCompanies(sortFlowCompanies(annotateFlowCompanies(companies || [], { fundId: profile.id })))
    setTimeout(() => setWatching(false), 2000)
  }

  function handleMarkSeen() {
    const profile = getFundProfile()
    if (!profile || !companies) return
    markSeen(profile.id, companies)
    setCompanies(sortFlowCompanies(annotateFlowCompanies(companies, { fundId: profile.id })))
  }

  function briefCompany(company) {
    const url = resolveDiscoverCompanyUrl(company)
    const profile = getFundProfile()
    const strategy = getActiveStrategy(profile)
    const thesis = watch?.thesis || strategy?.thesis || ''

    if (url && canAutogenBrief(company)) {
      sessionStorage.setItem('meridian_source_context', JSON.stringify(buildSourceContext(
        { thesis, meta: { flow: true }, fundId: profile?.id, strategyId: strategy?.id },
        company,
      )))
      const existing = findMemoByDomain(url, profile?.id)
      if (existing) {
        sessionStorage.setItem('memoId', existing.id)
        sessionStorage.setItem('memoSource', 'library')
        router.push('/memo')
        return
      }
      router.push(`/brief?url=${encodeURIComponent(url)}&autogen=1`)
      return
    }

    if (company?.personName || company?.name) {
      sessionStorage.setItem('meridian_source_context', JSON.stringify(buildSourceContext(
        { thesis, meta: { flow: true }, fundId: profile?.id, strategyId: strategy?.id },
        company,
      )))
      const q = new URLSearchParams({
        name: company.name,
        needsDomain: '1',
      })
      if (company.personName) q.set('founder', company.personName)
      router.push(`/brief?${q.toString()}`)
    }
  }

  function handleCompanyUpdate(name, updated) {
    setCompanies(prev => (prev || []).map(c => (c.name === name ? { ...c, ...updated } : c)))
  }

  const summary = useMemo(() => flowSummary(companies || []), [companies])
  const feedStats = useMemo(() => computeFlowFeedStats(companies || []), [companies])
  const newRows = useMemo(() => (companies || []).filter(c => c.isNew), [companies])
  const filteredRows = useMemo(
    () => filterBySourceType(companies || [], sourceFilter),
    [companies, sourceFilter],
  )
  const feedRows = useMemo(
    () => (briefableOnly ? filteredRows.filter(canAutogenBrief) : filteredRows),
    [filteredRows, briefableOnly],
  )
  const briefReadyCount = useMemo(
    () => (companies || []).filter(canAutogenBrief).length,
    [companies],
  )
  const thesisText = watch?.thesis || getActiveStrategy(fund)?.thesis || ''

  if (!hasFundProfile()) {
    return (
      <WorkspaceShell title="Deal Flow" subtitle="Continuous community sourcing">
        <WorkspacePage width="narrow">
          <EmptyState
            title="Choose a fund to start deal flow"
            description="Meridian watches your mandate against Velocity, DMZ, CDL and other community sources — and surfaces net-new companies between visits. That’s what funds pay for."
            primaryHref="/fund"
            primaryLabel="Choose fund"
            secondaryHref="/fund/setup"
            secondaryLabel="Set up fund"
          />
        </WorkspacePage>
      </WorkspaceShell>
    )
  }

  const subtitleBits = [
    fund?.fundName,
    summary.total ? `${summary.total} companies` : null,
    summary.newCount ? `${summary.newCount} new` : null,
  ].filter(Boolean)

  return (
    <WorkspaceShell
      title="Deal Flow"
      subtitle={subtitleBits.join(' · ')}
      actions={(
        <div className="flex flex-wrap items-center gap-2">
          {!watch ? (
            <Button size="sm" onClick={handleWatch}>
              {watching ? 'Watching…' : 'Watch mandate'}
            </Button>
          ) : (
            <Button size="sm" variant="ghost" onClick={loadFlow} disabled={loading}>
              Refresh
            </Button>
          )}
          {summary.newCount > 0 && (
            <Button size="sm" variant="ghost" onClick={handleMarkSeen}>
              Mark seen
            </Button>
          )}
          {feedRows.length > 0 && (
            <FlowDigestCard
              fundName={fund?.fundName || 'Fund'}
              thesis={thesisText}
              companies={companies || []}
              feedStats={feedStats}
              compact
            />
          )}
        </div>
      )}
    >
      <WorkspacePage width="wide" className="!max-w-none">
        {flowMeta?.coverageBanner && (
          <div className="mb-4 rounded-md border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            <p className="font-medium">{flowMeta.coverageBanner.title}</p>
            <p className="mt-1 opacity-90">{flowMeta.coverageBanner.detail}</p>
          </div>
        )}

        {companies?.length > 0 && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <Tabs value={sourceFilter} onValueChange={setSourceFilter}>
              <TabsList>
                {FLOW_SOURCE_FILTERS.map(f => (
                  <TabsTrigger key={f.id} value={f.id}>
                    {f.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <Button
              type="button"
              size="sm"
              variant={briefableOnly ? 'secondary' : 'ghost'}
              onClick={() => setBriefableOnly(v => !v)}
              title="Hide founder-only rows that need a domain before Brief"
            >
              Brief-ready ({briefReadyCount})
            </Button>
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-md border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {loading && !companies && (
          <div className="flex flex-col items-center justify-center py-24 text-sm text-muted-foreground">
            <div className="m-loader-bar mb-4"><div /></div>
            Loading deal flow
          </div>
        )}

        {summary.newCount > 0 && (
          <div className="mb-6">
            <div className="mb-2 text-sm font-medium text-muted-foreground">
              {summary.newCount} new since last visit
            </div>
            <div className="overflow-hidden rounded-lg border bg-card shadow-sm">
              <SourceTable
                companies={newRows}
                onGenerateMemo={briefCompany}
                onCompanyUpdate={handleCompanyUpdate}
                batchRunning={false}
                emptyReason="No new companies"
                fundName={fund?.fundName}
                thesis={thesisText}
                compact
              />
            </div>
          </div>
        )}

        {feedRows.length > 0 && (
          <div className="overflow-hidden rounded-lg border bg-card shadow-sm">
            <SourceTable
              companies={feedRows}
              onGenerateMemo={briefCompany}
              onCompanyUpdate={handleCompanyUpdate}
              batchRunning={false}
              fundName={fund?.fundName}
              thesis={thesisText}
              compact
            />
          </div>
        )}

        {!loading && companies?.length === 0 && (
          <EmptyState
            title="No community matches yet"
            description="Expand your thesis geography toward Canada / Ontario, or run Discover for a broader search."
            primaryHref="/discover"
            primaryLabel="Open Discover"
            secondaryHref="/fund"
            secondaryLabel="Edit mandate"
          />
        )}

        {!loading && companies?.length > 0 && feedRows.length === 0 && (
          <EmptyState
            title="All rows are filtered out"
            description={
              briefableOnly
                ? 'Brief-ready is on — showing only companies with a domain. Turn it off to see founder-only rows, or clear the source filter.'
                : 'No companies match this source filter. Switch back to All sources.'
            }
            primaryLabel={briefableOnly ? 'Show all rows' : 'Clear source filter'}
            onPrimary={() => {
              if (briefableOnly) setBriefableOnly(false)
              else setSourceFilter('all')
            }}
            secondaryHref="/discover"
            secondaryLabel="Open Discover"
          />
        )}
      </WorkspacePage>
    </WorkspaceShell>
  )
}

export default function FlowPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <FlowContent />
    </Suspense>
  )
}
