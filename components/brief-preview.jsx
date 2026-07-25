'use client'

/* External company favicons — dynamic URLs, not optimizable via next/image */
/* eslint-disable @next/next/no-img-element */

import { coverageLabel, coverageModeHint, scoreScrapeCoverage } from '@/lib/scrape-coverage'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

/** Compact company identity row — no OG hero card. */
export default function BriefPreview({ scraped, loading, className = '', researchMode = 'auto' }) {
  if (!scraped) return null

  const coverage = scoreScrapeCoverage(scraped)
  const badge = coverageLabel(coverage.level)
  const autoHint = researchMode === 'auto' ? coverageModeHint(coverage.level) : null
  const title = scraped.ogTitle || scraped.domain || 'Company'
  const initial = (title[0] || '?').toUpperCase()

  return (
    <div className={cn('rounded-lg border bg-card px-3 py-3', className)}>
      <div className="flex items-center gap-3">
        {scraped.favicon ? (
          <img src={scraped.favicon} alt="" className="h-8 w-8 shrink-0 rounded-md border bg-muted" />
        ) : (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary text-[12px] font-semibold text-primary-foreground">
            {initial}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate text-[13px] font-medium text-foreground">{title}</p>
            {loading && (
              <span className="shrink-0 text-[11px] text-muted-foreground">Researching…</span>
            )}
          </div>
          {scraped.domain && (
            <a
              href={`https://${scraped.domain}`}
              target="_blank"
              rel="noopener noreferrer"
              className="truncate font-mono text-[11px] text-muted-foreground hover:text-foreground hover:underline"
              onClick={e => e.stopPropagation()}
            >
              {scraped.domain}
            </a>
          )}
        </div>
        {badge && (
          <Badge variant="outline" className="shrink-0 text-[10px] text-muted-foreground">
            {badge}
          </Badge>
        )}
      </div>
      {(autoHint || (badge && coverage.level === 'low')) && (
        <p className="mt-2 text-[11px] leading-snug text-muted-foreground">
          {autoHint || 'Try Deep research or a better-documented company.'}
        </p>
      )}
    </div>
  )
}
