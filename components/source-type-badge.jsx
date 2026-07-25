'use client'

import { Badge } from '@/components/ui/badge'
import { sourceTypeLabel, isCommunitySourceType, LOW_CONFIDENCE_SOURCES } from '@/lib/source-type'
import { cn } from '@/lib/utils'

/**
 * Source-type badge — institutional outline style via shadcn.
 */
export default function SourceTypeBadge({ source, unverified, sourceConfidence, compact = false }) {
  const label = sourceTypeLabel(source)
  const isStealth = unverified || source === 'stealth_signal' || source === 'evertrace'
  const isLow = LOW_CONFIDENCE_SOURCES.has(source) || isStealth

  const size = compact ? 'px-1.5 py-0 text-[10px]' : ''

  if (source === 'incubator') {
    return (
      <Badge
        variant="outline"
        className={cn('border-primary/30 bg-primary/5 font-medium text-primary', size)}
        title={sourceConfidence === 'high' ? 'Incubator cohort with structured founders/domain' : 'Pre-vetted incubator cohort'}
      >
        {label}
      </Badge>
    )
  }

  if (source === 'grant' || source === 'scout' || isCommunitySourceType(source)) {
    return (
      <Badge variant="secondary" className={cn('font-medium', size)} title={label}>
        {label}
      </Badge>
    )
  }

  if (isLow || source === 'domain_registry') {
    return (
      <Badge variant="outline" className={cn('font-medium text-muted-foreground', size)} title="Weak or pre-announcement signal — verify before outreach">
        {source === 'domain_registry' ? label : 'Stealth'}
      </Badge>
    )
  }

  return (
    <Badge variant="outline" className={cn('font-medium text-muted-foreground', size)} title={label}>
      {label}
    </Badge>
  )
}
