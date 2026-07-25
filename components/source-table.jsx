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
    return <span className="text-muted-foreground">—</span>
  }
  const strong = score >= 80
  return (
    <Badge
      variant="outline"
      title={title}
      className={
        strong
          ? 'border-primary/30 bg-primary/5 font-mono tabular-nums text-primary'
          : 'font-mono tabular-nums text-muted-foreground'
      }
    >
      {score}
    </Badge>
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
        <div className="flex flex-wrap items-center justify-end gap-2 border-b px-3 py-2">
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
              <TableHead className="w-10">
                <input
                  type="checkbox"
                  checked={selected.size === companies.length}
                  onChange={toggleAll}
                  className="rounded border-input"
                />
              </TableHead>
            )}
            <TableHead className="min-w-[220px]">Company</TableHead>
            <TableHead className="w-20">Fit</TableHead>
            <TableHead className="w-28">Stage</TableHead>
            <TableHead className="w-32">Geo</TableHead>
            <TableHead className="w-36">Source</TableHead>
            <TableHead className="w-28 text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {companies.map((c, i) => {
            const briefable = canAutogenBrief(c)
            const flowReady = isFlowReady(c)
            const domain = (c.domain || c.url || '').replace(/^https?:\/\//, '').split('/')[0]
            const isNew = c?.isNew || c?.flowBadge === 'new'
            return (
              <TableRow key={`${c.name}-${i}`}>
                {powerBatch && (
                  <TableCell>
                    <input
                      type="checkbox"
                      checked={selected.has(c.name)}
                      onChange={() => toggle(c.name)}
                      className="rounded border-input"
                    />
                  </TableCell>
                )}
                <TableCell>
                  <div className="flex items-baseline gap-2">
                    <button
                      type="button"
                      onClick={() => onGenerateMemo(c)}
                      disabled={!flowReady}
                      className="text-left text-sm font-medium text-foreground hover:underline disabled:opacity-50"
                      title={briefable ? domain || 'Brief' : flowReady ? 'Add a domain to brief' : 'No domain or founder'}
                    >
                      {c.name}
                    </button>
                    {isNew && (
                      <Badge variant="outline" className="border-primary/30 px-1.5 py-0 text-[10px] text-primary">
                        New
                      </Badge>
                    )}
                  </div>
                  {domain && (
                    <div className="mt-0.5 font-mono text-[11px] text-muted-foreground">{domain}</div>
                  )}
                  {!compact && c.description && (
                    <div className="mt-1 max-w-md text-xs leading-snug text-muted-foreground">
                      {c.description}
                    </div>
                  )}
                  {(c.personName || c.provenance) && (
                    <div className="mt-1 text-[11px] text-muted-foreground">
                      {[c.personName, c.provenance].filter(Boolean).join(' · ')}
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  <FitBadge score={c.fitScore} reasons={c.matchReasons} />
                </TableCell>
                <TableCell className="text-muted-foreground">{c.stage || '—'}</TableCell>
                <TableCell className="text-muted-foreground">{c.geography || '—'}</TableCell>
                <TableCell>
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
                <TableCell className="text-right">
                  <div className="inline-flex items-center justify-end gap-1">
                    <Button
                      size="sm"
                      disabled={!flowReady}
                      onClick={() => onGenerateMemo(c)}
                      title={briefable ? 'Generate brief' : flowReady ? 'Add domain on Brief page' : 'Needs domain or founder'}
                    >
                      {briefable ? 'Brief' : flowReady ? 'Add domain' : '—'}
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="More actions">
                          <MoreHorizontal className="h-4 w-4" />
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
