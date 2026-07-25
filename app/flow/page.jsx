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
import { canAutogenBrief } from '@/lib/flow-quality'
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
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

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
  const [viewFilter, setViewFilter] = useState('all') // all | new | briefable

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
  const filteredBySource = useMemo(
    () => filterBySourceType(companies || [], sourceFilter),
    [companies, sourceFilter],
  )
  const feedRows = useMemo(() => {
    if (viewFilter === 'new') return filteredBySource.filter(c => c.isNew)
    if (viewFilter === 'briefable') return filteredBySource.filter(canAutogenBrief)
    return filteredBySource
  }, [filteredBySource, viewFilter])
  const briefReadyCount = useMemo(
    () => (companies || []).filter(canAutogenBrief).length,
    [companies],
  )
  const thesisText = watch?.thesis || getActiveStrategy(fund)?.thesis || ''

  if (!hasFundProfile()) {
    return (
      <WorkspaceShell title="Deal Flow" subtitle="Mandate watch">
        <WorkspacePage width="full">
          <EmptyState
            title="Choose a fund to start deal flow"
            description="Meridian watches your mandate against Velocity, DMZ, CDL and other community sources — and surfaces net-new companies between visits."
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
    summary.total ? `${summary.total}` : null,
    summary.newCount ? `${summary.newCount} new` : null,
  ].filter(Boolean)

  return (
    <WorkspaceShell
      title="Deal Flow"
      subtitle={subtitleBits.join(' · ')}
      actions={(
        <>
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
          {(companies?.length > 0) && (
            <FlowDigestCard
              fundName={fund?.fundName || 'Fund'}
              thesis={thesisText}
              companies={companies || []}
              feedStats={feedStats}
              compact
            />
          )}
        </>
      )}
    >
      <div className="flex h-full min-h-0 flex-col">
        {companies?.length > 0 && (
          <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-[#e2e5ea] bg-[#f4f5f7] px-5 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Tabs value={viewFilter} onValueChange={setViewFilter}>
                <TabsList className="h-8 bg-[#e8eaee]">
                  <TabsTrigger value="all" className="h-7 px-2.5 text-[12px]">
                    All
                  </TabsTrigger>
                  <TabsTrigger value="new" className="h-7 px-2.5 text-[12px]">
                    New{summary.newCount ? ` (${summary.newCount})` : ''}
                  </TabsTrigger>
                  <TabsTrigger value="briefable" className="h-7 px-2.5 text-[12px]">
                    Brief-ready ({briefReadyCount})
                  </TabsTrigger>
                </TabsList>
              </Tabs>
              <Tabs value={sourceFilter} onValueChange={setSourceFilter}>
                <TabsList className="h-8 bg-[#e8eaee]">
                  {FLOW_SOURCE_FILTERS.map(f => (
                    <TabsTrigger key={f.id} value={f.id} className="h-7 px-2.5 text-[12px]">
                      {f.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </div>
          </div>
        )}

        <div className="flex-1 px-0">
        {flowMeta?.coverageBanner && (
          <Alert variant="destructive" className="mx-5 mt-4">
            <AlertTitle>{flowMeta.coverageBanner.title}</AlertTitle>
            <AlertDescription>{flowMeta.coverageBanner.detail}</AlertDescription>
          </Alert>
        )}

        {error && (
          <Alert variant="destructive" className="mx-5 mt-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {loading && !companies && (
          <div className="mx-5 mb-5 overflow-hidden rounded-lg border border-[#e2e5ea] bg-white shadow-sm">
            <div className="space-y-0 divide-y">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-3">
                  <Skeleton className="h-7 w-7 rounded-md" />
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-4 w-8" />
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="ml-auto h-7 w-14" />
                </div>
              ))}
            </div>
          </div>
        )}

        {feedRows.length > 0 && (
          <div className="mx-5 mb-5 overflow-hidden rounded-lg border border-[#e2e5ea] bg-white shadow-sm">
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
          <div className="px-5">
            <EmptyState
              title="No community matches yet"
              description="Expand your thesis geography toward Canada / Ontario, or run Discover for a broader search."
              primaryHref="/discover"
              primaryLabel="Open Discover"
              secondaryHref="/fund"
              secondaryLabel="Edit mandate"
            />
          </div>
        )}

        {!loading && companies?.length > 0 && feedRows.length === 0 && (
          <div className="px-5">
            <EmptyState
              title="No rows match this filter"
              description={
                viewFilter === 'briefable'
                  ? 'Brief-ready shows only companies with a domain. Switch to All to see founder-only rows.'
                  : viewFilter === 'new'
                    ? 'Nothing new since your last visit. Switch to All or refresh the watch.'
                    : 'No companies match this source filter.'
              }
              primaryLabel="Clear filters"
              onPrimary={() => {
                setViewFilter('all')
                setSourceFilter('all')
              }}
              secondaryHref="/discover"
              secondaryLabel="Open Discover"
            />
          </div>
        )}
        </div>
      </div>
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
