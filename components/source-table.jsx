'use client'

import { useState } from 'react'
import { getFundProfile } from '@/lib/fund-profile'
import { filterCompaniesNeedingBrief } from '@/lib/memo-library'
import { estimateBatchCost } from '@/lib/cost-estimate'
import { isPowerBatchEnabled, setPowerBatchEnabled } from '@/lib/discover-state'
import CoverageProof from '@/components/coverage-proof'
import SourceTypeBadge from '@/components/source-type-badge'
import { copyCompanyForCrm, downloadFlowCsv } from '@/lib/crm-export'
import { canAutogenBrief, isFlowReady } from '@/lib/flow-quality'

function FitBadge({ score, reasons }) {
  const cls = score >= 80 ? 'm-badge-high' : score >= 60 ? 'm-badge-mid' : 'm-badge-low'
  const title = Array.isArray(reasons) && reasons.length
    ? reasons.join(' · ')
    : score != null ? `Fit ${score}` : ''
  return <span className={cls} title={title}>{score ?? '—'}</span>
}

function confirmBatchBrief(companies) {
  const fund = getFundProfile()
  const needing = filterCompaniesNeedingBrief(companies, { fundId: fund?.id })
  const skipped = companies.length - needing.length

  if (needing.length === 0) {
    window.alert('All selected companies already have recent briefs in your library.')
    return false
  }

  const cost = estimateBatchCost(needing.length)
  const skipNote = skipped > 0 ? `\n\n${skipped} will be skipped (already briefed).` : ''
  return window.confirm(
    `Generate ${needing.length} brief${needing.length === 1 ? '' : 's'} (~$${cost} estimated API cost)?${skipNote}`
  )
}

export default function SourceTable({
  companies,
  onGenerateMemo,
  onBatchBrief,
  onDemote,
  onCompanyUpdate,
  batchRunning,
  demotedCount = 0,
  emptyReason = 'no_matches',
  fundName = '',
  thesis = '',
  showExport = true,
  compact = false,
}) {
  const [selected, setSelected] = useState(new Set())
  const [powerBatch, setPowerBatch] = useState(isPowerBatchEnabled())
  const [copiedCrm, setCopiedCrm] = useState(null)
  const [menuFor, setMenuFor] = useState(null)

  function toggle(name) {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })
  }

  function toggleAll() {
    setSelected(selected.size === companies.length ? new Set() : new Set(companies.map(c => c.name)))
  }

  function togglePowerBatch() {
    const next = !powerBatch
    setPowerBatch(next)
    setPowerBatchEnabled(next)
  }

  const selectedCompanies = companies.filter(c => selected.has(c.name))

  function handleBatch(companiesToBrief) {
    const briefable = companiesToBrief.filter(canAutogenBrief)
    if (!briefable.length) {
      window.alert('Selected rows need a live domain before batch brief — add a website first.')
      return
    }
    if (!confirmBatchBrief(briefable)) return
    onBatchBrief?.(briefable)
  }

  if (!companies.length) {
    const message = emptyReason === 'all_demoted'
      ? 'All results hidden — restore from discover or run a new search.'
      : emptyReason === 'zero_results'
        ? 'Search returned no companies — try a broader thesis.'
        : 'No companies match filters.'
    return (
      <div className="flex h-40 items-center justify-center px-6 text-center text-[13px]" style={{ color: 'var(--m-muted)' }}>
        {message}
        {demotedCount > 0 && emptyReason !== 'all_demoted' && ` · ${demotedCount} hidden`}
      </div>
    )
  }

  return (
    <div>
      {(showExport || onBatchBrief) && (
        <div className="flex flex-wrap items-center justify-end gap-2 border-b px-4 py-2.5" style={{ borderColor: 'var(--m-border)' }}>
          {onBatchBrief && (
            <button type="button" onClick={togglePowerBatch} className="m-btn-ghost m-btn-sm">
              {powerBatch ? 'Hide batch' : 'Batch'}
            </button>
          )}
          {powerBatch && onBatchBrief && (
            <>
              <button
                type="button"
                onClick={() => handleBatch(selectedCompanies)}
                disabled={batchRunning || selectedCompanies.length === 0}
                className="m-btn-secondary m-btn-sm"
              >
                Brief selected ({selectedCompanies.length})
              </button>
              <button
                type="button"
                onClick={() => handleBatch(companies.slice(0, 3))}
                disabled={batchRunning}
                className="m-btn-ghost m-btn-sm"
              >
                Top 3
              </button>
            </>
          )}
          {showExport && (
            <button
              type="button"
              onClick={() => downloadFlowCsv(companies)}
              className="m-btn-ghost m-btn-sm"
              title="Export Affinity-ready CSV"
            >
              Export CSV
            </button>
          )}
        </div>
      )}

      <div className="m-table-wrap !rounded-none !border-0">
        <table className="m-table">
          <thead>
            <tr>
              {powerBatch && (
                <th className="w-10">
                  <input type="checkbox" checked={selected.size === companies.length} onChange={toggleAll} className="rounded" />
                </th>
              )}
              <th>Company</th>
              <th className="w-20">Fit</th>
              <th className="w-28">Stage</th>
              <th className="w-28">Geo</th>
              <th className="w-36">Source</th>
              <th className="w-28">Actions</th>
            </tr>
          </thead>
          <tbody>
            {companies.map((c, i) => {
              const briefable = canAutogenBrief(c)
              const flowReady = isFlowReady(c)
              const domain = (c.domain || c.url || '').replace(/^https?:\/\//, '').split('/')[0]
              const isNew = c?.isNew || c?.flowBadge === 'new'
              return (
                <tr key={`${c.name}-${i}`} className="group">
                  {powerBatch && (
                    <td>
                      <input type="checkbox" checked={selected.has(c.name)} onChange={() => toggle(c.name)} className="rounded" />
                    </td>
                  )}
                  <td>
                    <div className="flex items-baseline gap-2">
                      <button
                        type="button"
                        onClick={() => onGenerateMemo(c)}
                        disabled={!flowReady}
                        className="text-left text-[14px] font-medium hover:underline disabled:opacity-50"
                        title={briefable ? domain || 'Brief' : flowReady ? 'Add a domain to brief' : 'No domain or founder'}
                      >
                        {c.name}
                      </button>
                      {isNew && (
                        <span className="text-[11px] font-medium" style={{ color: 'var(--m-accent)' }}>New</span>
                      )}
                    </div>
                    {domain && (
                      <div className="mt-0.5 font-mono text-[11px]" style={{ color: 'var(--m-muted-2)' }}>
                        {domain}
                      </div>
                    )}
                    {!compact && c.description && (
                      <div className="mt-1 max-w-md text-[12px] leading-snug" style={{ color: 'var(--m-muted)' }}>
                        {c.description}
                      </div>
                    )}
                    {(c.personName || c.provenance) && (
                      <div className="mt-1 text-[11px]" style={{ color: 'var(--m-muted-2)' }}>
                        {[c.personName, c.provenance].filter(Boolean).join(' · ')}
                      </div>
                    )}
                  </td>
                  <td>
                    <FitBadge score={c.fitScore} reasons={c.matchReasons} />
                  </td>
                  <td className="text-[13px]" style={{ color: 'var(--m-muted)' }}>{c.stage || '—'}</td>
                  <td className="text-[13px]" style={{ color: 'var(--m-muted)' }}>{c.geography || '—'}</td>
                  <td>
                    <SourceTypeBadge
                      source={c.source}
                      unverified={c.unverified}
                      sourceConfidence={c.sourceConfidence}
                      compact
                    />
                    {c.coverage?.status === 'community_first' || c.ledger?.verification?.status === 'verified_miss' ? (
                      <div className="mt-1">
                        <CoverageProof coverage={c.coverage} ledger={c.ledger} compact />
                      </div>
                    ) : null}
                  </td>
                  <td>
                    <div className="relative flex items-center gap-1">
                      <button
                        onClick={() => onGenerateMemo(c)}
                        disabled={!flowReady}
                        className="m-btn-primary m-btn-sm"
                        title={briefable ? 'Generate brief' : flowReady ? 'Add domain on Brief page' : 'Needs domain or founder'}
                      >
                        {briefable ? 'Brief' : flowReady ? 'Add domain' : '—'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setMenuFor(menuFor === c.name ? null : c.name)}
                        className="m-btn-ghost m-btn-sm px-2"
                        aria-label="More actions"
                      >
                        ···
                      </button>
                      {menuFor === c.name && (
                        <div
                          className="absolute right-0 top-full z-20 mt-1 min-w-[140px] rounded-md border py-1"
                          style={{
                            borderColor: 'var(--m-border)',
                            background: 'var(--m-surface)',
                            boxShadow: 'var(--m-shadow)',
                          }}
                        >
                          <button
                            type="button"
                            className="block w-full px-3 py-1.5 text-left text-[12px] hover:bg-[color:var(--m-surface-2)]"
                            onClick={async () => {
                              try {
                                await copyCompanyForCrm(c)
                                setCopiedCrm(c.name)
                                setTimeout(() => setCopiedCrm(null), 1500)
                              } catch { /* clipboard blocked */ }
                              setMenuFor(null)
                            }}
                          >
                            {copiedCrm === c.name ? 'Copied' : 'Copy for CRM'}
                          </button>
                          {onDemote && (
                            <button
                              type="button"
                              className="block w-full px-3 py-1.5 text-left text-[12px] hover:bg-[color:var(--m-surface-2)]"
                              onClick={() => {
                                onDemote(c)
                                setMenuFor(null)
                              }}
                            >
                              Hide
                            </button>
                          )}
                          {onCompanyUpdate && (
                            <span className="sr-only">{fundName} {thesis}</span>
                          )}
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
