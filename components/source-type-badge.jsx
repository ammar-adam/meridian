'use client'

import { Badge } from '@/components/ui/badge'
import { sourceTypeLabel, LOW_CONFIDENCE_SOURCES } from '@/lib/source-type'
import { cn } from '@/lib/utils'

/**
 * Source-type badge — uniform outline / muted. One accent signal only on New/fit elsewhere.
 */
export default function SourceTypeBadge({ source, unverified, sourceConfidence, compact = false }) {
  const label = sourceTypeLabel(source)
  const isStealth = unverified || source === 'stealth_signal' || source === 'evertrace'
  const isLow = LOW_CONFIDENCE_SOURCES.has(source) || isStealth
  const size = compact ? 'px-1.5 py-0 text-[10px]' : 'text-[11px]'

  const title =
    source === 'incubator'
      ? (sourceConfidence === 'high'
        ? 'Incubator cohort with structured founders/domain'
        : 'Pre-vetted incubator cohort')
      : isLow
        ? 'Weak or pre-announcement signal — verify before outreach'
        : label

  return (
    <Badge
      variant="outline"
      title={title}
      className={cn('font-medium text-muted-foreground', size)}
    >
      {isLow && source !== 'domain_registry' ? 'Stealth' : label}
    </Badge>
  )
}
