'use client'

import { useState } from 'react'
import { MoreHorizontal } from 'lucide-react'
import { getFundProfile } from '@/lib/fund-profile'
import { filterCompaniesNeedingBrief } from '@/lib/memo-library'
import { estimateBatchCost } from '@/lib/cost-estimate'
import { isPowerBatchEnabled, setPowerBatchEnabled } from '@/lib/discover-state'
import CoverageProof from '@/components/coverage-proof'
import SourceTypeBadge from '@/components/source-type-badge'
import { copyCompanyForCrm, downloadFlowCsv } from '@/lib/crm-export'
import { canAutogenBrief, isFlowReady } from '@/lib/flow-quality'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

function FitBadge({ score, reasons }) {
  const title = Array.isArray(reasons) && reasons.length
    ? reasons.join(' · ')
    : score != null ? `Fit ${score}` : ''
  if (score == null) {
    return <span className="text-[12px] text-muted-foreground">—</span>
  }
  return (
    <span
      title={title}
      className={
        score >= 80
          ? 'font-mono text-[12px] tabular-nums text-foreground'
          : 'font-mono text-[12px] tabular-nums text-muted-foreground'
      }
    >
      {score}
    </span>
  )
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
      <div className="flex h-40 items-center justify-center px-6 text-center text-sm text-muted-foreground">
        {message}
        {demotedCount > 0 && emptyReason !== 'all_demoted' && ` · ${demotedCount} hidden`}
      </div>
    )
  }

  return (
    <div>
      {(showExport || onBatchBrief) && (
        <div className="flex flex-wrap items-center justify-end gap-2 border-b border-[#e5e7eb] bg-[#fafafa] px-5 py-2">
          {onBatchBrief && (
            <Button type="button" variant="ghost" size="sm" onClick={togglePowerBatch}>
              {powerBatch ? 'Hide batch' : 'Batch'}
            </Button>
          )}
          {powerBatch && onBatchBrief && (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleBatch(selectedCompanies)}
                disabled={batchRunning || selectedCompanies.length === 0}
              >
                Brief selected ({selectedCompanies.length})
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => handleBatch(companies.slice(0, 3))}
                disabled={batchRunning}
              >
                Top 3
              </Button>
            </>
          )}
          {showExport && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => downloadFlowCsv(companies)}
            >
              Export CSV
            </Button>
          )}
        </div>
      )}

      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {powerBatch && (
              <TableHead className="w-10 px-3">
                <Checkbox
                  checked={selected.size === companies.length && companies.length > 0}
                  onCheckedChange={toggleAll}
                  aria-label="Select all"
                />
              </TableHead>
            )}
            <TableHead className="h-9 min-w-[220px] px-5 text-[11px] font-semibold uppercase tracking-wide text-[#6b7280]">Company</TableHead>
            <TableHead className="h-9 w-16 px-3 text-[11px] font-semibold uppercase tracking-wide text-[#6b7280]">Fit</TableHead>
            <TableHead className="h-9 w-28 px-3 text-[11px] font-semibold uppercase tracking-wide text-[#6b7280]">Stage</TableHead>
            <TableHead className="h-9 w-32 px-3 text-[11px] font-semibold uppercase tracking-wide text-[#6b7280]">Geo</TableHead>
            <TableHead className="h-9 w-36 px-3 text-[11px] font-semibold uppercase tracking-wide text-[#6b7280]">Source</TableHead>
            <TableHead className="h-9 w-28 px-5 text-right text-[11px] font-semibold uppercase tracking-wide text-[#6b7280]">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {companies.map((c, i) => {
            const briefable = canAutogenBrief(c)
            const flowReady = isFlowReady(c)
            const domain = (c.domain || c.url || '').replace(/^https?:\/\//, '').split('/')[0]
            const isNew = c?.isNew || c?.flowBadge === 'new'
            return (
              <TableRow key={`${c.name}-${i}`} className="h-12 border-[#f3f4f6] hover:bg-[#f8faf9]">
                {powerBatch && (
                  <TableCell className="px-5 py-2">
                    <Checkbox
                      checked={selected.has(c.name)}
                      onCheckedChange={() => toggle(c.name)}
                      aria-label={`Select ${c.name}`}
                    />
                  </TableCell>
                )}
                <TableCell className="px-5 py-2">
                  <div className="flex items-start gap-2.5">
                    <span
                      aria-hidden
                      className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#eef2f0] text-[11px] font-semibold text-[#1a4537]"
                    >
                      {(c.name?.[0] || '?').toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2">
                        <button
                          type="button"
                          onClick={() => onGenerateMemo(c)}
                          disabled={!flowReady}
                          className="text-left text-[13px] font-medium text-[#111827] hover:underline disabled:opacity-50"
                          title={briefable ? domain || 'Brief' : flowReady ? 'Add a domain to brief' : 'No domain or founder'}
                        >
                          {c.name}
                        </button>
                        {isNew && (
                          <Badge variant="outline" className="border-[#1a4537]/25 px-1.5 py-0 text-[10px] text-[#1a4537]">
                            New
                          </Badge>
                        )}
                      </div>
                      {domain && (
                        <div className="mt-0.5 font-mono text-[10px] text-[#6b7280]">{domain}</div>
                      )}
                      {!compact && c.description && (
                        <div className="mt-1 max-w-md text-xs leading-snug text-[#6b7280]">
                          {c.description}
                        </div>
                      )}
                      {(c.personName || c.provenance) && (
                        <div className="mt-0.5 text-[10px] text-[#9ca3af]">
                          {[c.personName, c.provenance].filter(Boolean).join(' · ')}
                        </div>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="px-3 py-2">
                  <FitBadge score={c.fitScore} reasons={c.matchReasons} />
                </TableCell>
                <TableCell className="px-3 py-2 text-[12px] text-muted-foreground">{c.stage || '—'}</TableCell>
                <TableCell className="px-3 py-2 text-[12px] text-muted-foreground">{c.geography || '—'}</TableCell>
                <TableCell className="px-3 py-2">
                  <SourceTypeBadge
                    source={c.source}
                    unverified={c.unverified}
                    sourceConfidence={c.sourceConfidence}
                    compact
                  />
                  {(c.coverage?.status === 'community_first' || c.ledger?.verification?.status === 'verified_miss') && (
                    <div className="mt-1">
                      <CoverageProof coverage={c.coverage} ledger={c.ledger} compact />
                    </div>
                  )}
                </TableCell>
                <TableCell className="px-5 py-2 text-right">
                  <div className="inline-flex items-center justify-end gap-0.5">
                    <Button
                      size="sm"
                      variant={briefable ? 'default' : 'outline'}
                      disabled={!flowReady}
                      onClick={() => onGenerateMemo(c)}
                      className={briefable ? 'h-7 bg-[#1a4537] px-2.5 text-[11px] hover:bg-[#123328]' : 'h-7 px-2.5 text-[11px]'}
                      title={briefable ? 'Generate brief' : flowReady ? 'Add domain on Brief page' : 'Needs domain or founder'}
                    >
                      {briefable ? 'Brief' : flowReady ? 'Add domain' : '—'}
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="More actions">
                          <MoreHorizontal className="h-3.5 w-3.5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={async () => {
                            try {
                              await copyCompanyForCrm(c)
                              setCopiedCrm(c.name)
                              setTimeout(() => setCopiedCrm(null), 1500)
                            } catch { /* clipboard blocked */ }
                          }}
                        >
                          {copiedCrm === c.name ? 'Copied' : 'Copy for CRM'}
                        </DropdownMenuItem>
                        {onDemote && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => onDemote(c)}>
                              Hide from feed
                            </DropdownMenuItem>
                          </>
                        )}
                        {onCompanyUpdate && (
                          <span className="sr-only">{fundName} {thesis}</span>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
