'use client'

import { useMemo, useState } from 'react'
import { buildFlowDigest, digestMailto } from '@/lib/flow-digest'
import { computeFlowFeedStats } from '@/lib/flow-feed-stats'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

/**
 * Monday digest — compact header control via shadcn dropdown.
 */
export default function FlowDigestCard({
  fundName,
  thesis,
  companies,
  feedStats: feedStatsProp,
  compact = false,
}) {
  const [copied, setCopied] = useState(false)

  const digest = useMemo(
    () => buildFlowDigest({ fundName, thesis, companies: companies || [] }),
    [fundName, thesis, companies],
  )
  const computedStats = useMemo(
    () => computeFlowFeedStats(companies || []),
    [companies],
  )
  const feedStats = feedStatsProp || computedStats

  async function copyDigest() {
    try {
      await navigator.clipboard.writeText(digest.text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  if (!companies?.length) return null

  const count = digest.stats.newCount || digest.stats.freshCount || feedStats?.total || 0

  if (compact) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="sm" variant="outline">Digest</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="font-normal">
            <div className="text-sm font-medium text-foreground">{count} to review</div>
            <div className="text-xs text-muted-foreground">Monday digest for {fundName}</div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={copyDigest}>
            {copied ? 'Copied' : 'Copy digest'}
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <a href={digestMailto(digest)}>Email digest</a>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  return (
    <div className="mb-6 rounded-lg border bg-card px-5 py-4 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Monday digest</p>
      <h3 className="mt-1 text-base font-semibold tracking-tight">
        {count} companies for {fundName}
      </h3>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={copyDigest}>
          {copied ? 'Copied' : 'Copy digest'}
        </Button>
        <Button size="sm" variant="outline" asChild>
          <a href={digestMailto(digest)}>Email digest</a>
        </Button>
      </div>
    </div>
  )
}
