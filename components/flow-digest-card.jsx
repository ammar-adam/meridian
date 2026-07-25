'use client'

import { useMemo, useState } from 'react'
import { buildFlowDigest, digestMailto } from '@/lib/flow-digest'
import { computeFlowFeedStats } from '@/lib/flow-feed-stats'

/**
 * Monday digest — compact header control, or expanded card when needed.
 */
export default function FlowDigestCard({
  fundName,
  thesis,
  companies,
  feedStats: feedStatsProp,
  compact = false,
}) {
  const [copied, setCopied] = useState(false)
  const [open, setOpen] = useState(false)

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

  if (compact) {
    return (
      <div className="relative">
        <button type="button" onClick={() => setOpen(v => !v)} className="m-btn-secondary m-btn-sm">
          Digest
        </button>
        {open && (
          <div
            className="absolute right-0 top-full z-20 mt-2 w-64 rounded-md border p-3 shadow-lg"
            style={{
              borderColor: 'var(--m-border)',
              background: 'var(--m-surface)',
              boxShadow: 'var(--m-shadow-lg)',
            }}
          >
            <p className="text-[13px] font-medium" style={{ color: 'var(--m-text)' }}>
              {digest.stats.newCount || digest.stats.freshCount || feedStats?.total || 0} to review
            </p>
            <p className="mt-1 text-[12px]" style={{ color: 'var(--m-muted)' }}>
              Copy or email a Monday digest for {fundName}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={copyDigest} className="m-btn-primary m-btn-sm">
                {copied ? 'Copied' : 'Copy'}
              </button>
              <a href={digestMailto(digest)} className="m-btn-ghost m-btn-sm">
                Email
              </a>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div
      className="mb-6 overflow-hidden border px-5 py-4"
      style={{
        borderColor: 'var(--m-border)',
        background: 'var(--m-surface)',
        borderRadius: 'var(--m-radius)',
        boxShadow: 'var(--m-shadow-xs)',
      }}
    >
      <p className="m-kicker mb-1">Monday digest</p>
      <h3 className="text-[16px] font-semibold tracking-tight" style={{ color: 'var(--m-text)' }}>
        {digest.stats.newCount || digest.stats.freshCount} companies for {fundName}
      </h3>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={copyDigest} className="m-btn-primary m-btn-sm">
          {copied ? 'Copied' : 'Copy digest'}
        </button>
        <a href={digestMailto(digest)} className="m-btn-secondary m-btn-sm">
          Email digest
        </a>
      </div>
    </div>
  )
}
