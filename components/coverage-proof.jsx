'use client'

import { Badge } from '@/components/ui/badge'

/**
 * Visible data-wedge proof on each Flow/Discover row.
 */
export default function CoverageProof({ coverage, ledger, stage, compact = false }) {
  if (!coverage?.label && !ledger) return null

  const communityFirst = coverage?.status === 'community_first'
  const communitySourced = coverage?.status === 'community_sourced'
  const alsoPublic = coverage?.status === 'also_public'
  const verifiedMiss = ledger?.verification?.status === 'verified_miss'
  const signalBased = ledger?.verification?.status === 'signal_based'

  const label = signalBased
    ? 'Signal'
    : verifiedMiss || communityFirst
      ? 'Not in index'
      : alsoPublic
        ? 'Public'
        : communitySourced
          ? 'Community'
          : 'Unchecked'

  const emphasized = signalBased || communityFirst || verifiedMiss || communitySourced

  if (compact) {
    return (
      <Badge
        variant="outline"
        className={
          emphasized
            ? 'border-primary/30 bg-primary/5 px-1.5 py-0 text-[10px] font-medium text-primary'
            : 'px-1.5 py-0 text-[10px] font-medium text-muted-foreground'
        }
        title={ledger?.verification?.detail || coverage?.detail || coverage?.label}
      >
        {label}
      </Badge>
    )
  }

  const firstSeen = ledger?.firstSeen || coverage?.cohortDate
  const ageDays = ledger?.ageDays
  const meridianFirstSeen = ledger?.meridianFirstSeen
  const indexTest = ledger?.indexTest

  return (
    <div className="mt-1.5 rounded-md border bg-muted/40 px-2.5 py-2">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium">
        <span>{ledger?.verification?.label || coverage?.label}</span>
        {indexTest?.testedAt && (
          <span className="font-mono text-[10px] text-muted-foreground">
            checked {indexTest.testedAt}
          </span>
        )}
        {stage && (
          <Badge variant="secondary" className="px-1 py-0 text-[9px] uppercase tracking-wide">
            {stage}
          </Badge>
        )}
      </div>
      <div className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-[10px] text-muted-foreground">
        {firstSeen && (
          <span>Cohort {firstSeen}{ageDays != null ? ` · ${ageDays}d ago` : ''}</span>
        )}
        {meridianFirstSeen && (
          <span title="When Meridian first recorded this company (server-side ledger)">
            On Meridian since {String(meridianFirstSeen).slice(0, 10)}
          </span>
        )}
      </div>
      {(ledger?.provenance || coverage?.provenance) && (
        <div className="mt-0.5 text-[10px] leading-snug text-muted-foreground">
          {ledger?.provenance || coverage?.provenance}
        </div>
      )}
      {ledger?.verification?.detail && (
        <div className="mt-0.5 text-[10px] leading-snug text-muted-foreground">
          {ledger.verification.detail}
        </div>
      )}
    </div>
  )
}
