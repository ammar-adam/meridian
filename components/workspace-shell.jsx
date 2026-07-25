'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { getWorkspaceSnapshot } from '@/lib/workspace-snapshot'
import FundGate from '@/components/fund-gate'
import AuthBar from '@/components/auth-bar'
import ClerkLiveBanner from '@/components/clerk-live-banner'
import DemoEnvBanner from '@/components/demo-env-banner'
import { FundSwitcher } from '@/components/context-switcher'

const NAV_GROUPS = [
  {
    label: 'Core',
    items: [
      { href: '/flow', label: 'Deal Flow', badgeKey: 'pendingReview', badgeOnlyIf: false },
      { href: '/discover', label: 'Discover' },
      { href: '/brief', label: 'Brief' },
      { href: '/library', label: 'Library', badgeKey: 'pendingReview' },
      { href: '/thesis', label: 'Thesis', badgeKey: 'reviewedCount' },
    ],
  },
  {
    label: 'More',
    items: [
      { href: '/schools', label: 'Schools' },
      { href: '/pilot', label: 'Coverage' },
      { href: '/fund', label: 'Fund' },
    ],
  },
]

export default function WorkspaceShell({ children, title, subtitle, actions, hideNewBrief = false }) {
  const pathname = usePathname()
  const [snap, setSnap] = useState(null)

  function refreshSnap() {
    setSnap(getWorkspaceSnapshot())
  }

  useEffect(() => {
    refreshSnap()
    window.addEventListener('meridian-context-change', refreshSnap)
    return () => window.removeEventListener('meridian-context-change', refreshSnap)
  }, [pathname])

  function navBadge(key) {
    if (!snap || !key) return null
    if (key === 'pendingReview' && snap.pendingReview > 0) return snap.pendingReview
    if (key === 'reviewedCount' && snap.reviewedCount > 0) return snap.reviewedCount
    return null
  }

  return (
    <FundGate>
      <DemoEnvBanner />
      <ClerkLiveBanner />
      <div className="flex h-screen overflow-hidden" style={{ background: 'var(--m-bg)' }}>
        <aside className="m-workspace-sidebar flex w-[220px] shrink-0 flex-col">
          <div className="border-b px-3.5 py-3.5" style={{ borderColor: 'var(--m-sidebar-border)' }}>
            <Link href="/" className="mb-3 flex items-center gap-2.5 px-0.5">
              <div className="m-logo text-[12px]">M</div>
              <span className="m-serif text-[16px] text-white">Meridian</span>
            </Link>
            <FundSwitcher variant="sidebar" onChange={refreshSnap} />
          </div>

          <nav className="flex-1 overflow-y-auto px-2.5 py-3">
            {NAV_GROUPS.map(group => (
              <div key={group.label} className="mb-4 last:mb-0">
                <div
                  className="mb-1 px-2.5 text-[10px] font-medium uppercase tracking-[0.12em]"
                  style={{ color: 'var(--m-sidebar-muted-2)' }}
                >
                  {group.label}
                </div>
                <div className="flex flex-col gap-0.5">
                  {group.items.map(item => {
                    const active = pathname === item.href || pathname.startsWith(item.href + '/')
                    const badge = navBadge(item.badgeKey)
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`m-nav-item ${active ? 'm-nav-item-active' : ''}`}
                      >
                        <span className="min-w-0 flex-1 truncate">{item.label}</span>
                        {badge != null && <span className="m-nav-badge">{badge}</span>}
                      </Link>
                    )
                  })}
                </div>
              </div>
            ))}
          </nav>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header
            className="flex min-h-14 shrink-0 items-center justify-between gap-4 border-b px-5 sm:px-6"
            style={{ borderColor: 'var(--m-border)', background: 'var(--m-surface)' }}
          >
            <div className="min-w-0 flex-1 py-2.5">
              {title && (
                <h1 className="truncate text-[17px] font-semibold tracking-tight" style={{ color: 'var(--m-text)' }}>
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="mt-0.5 truncate text-[13px]" style={{ color: 'var(--m-muted)' }}>
                  {subtitle}
                </p>
              )}
            </div>
            <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
              {actions}
              <AuthBar />
              {!hideNewBrief && pathname !== '/brief' && (
                <Link href="/brief" className="m-btn-primary m-btn-sm">New brief</Link>
              )}
            </div>
          </header>

          <main className="flex-1 overflow-y-auto" style={{ background: 'var(--m-bg)' }}>
            {children}
          </main>
        </div>
      </div>
    </FundGate>
  )
}
