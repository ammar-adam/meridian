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
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'

const NAV_GROUPS = [
  {
    label: 'Workspace',
    items: [
      { href: '/flow', label: 'Deal Flow', badgeKey: 'pendingReview' },
      { href: '/discover', label: 'Discover' },
      { href: '/brief', label: 'Brief' },
      { href: '/library', label: 'Library', badgeKey: 'pendingReview' },
      { href: '/thesis', label: 'Thesis', badgeKey: 'reviewedCount' },
    ],
  },
  {
    label: 'Firm',
    items: [
      { href: '/schools', label: 'Schools' },
      { href: '/pilot', label: 'Coverage' },
      { href: '/fund', label: 'Settings' },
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
      <div className="flex h-screen overflow-hidden bg-background">
        <aside className="flex w-[232px] shrink-0 flex-col border-r border-white/10 bg-[color:var(--m-sidebar)] text-[color:var(--m-sidebar-text)]">
          <div className="border-b border-white/10 px-4 py-4">
            <Link href="/" className="mb-3 flex items-center gap-2.5">
              <div className="m-logo text-[12px]">M</div>
              <span className="m-serif text-[16px] text-white">Meridian</span>
            </Link>
            <FundSwitcher variant="sidebar" onChange={refreshSnap} />
          </div>

          <ScrollArea className="flex-1 px-2.5 py-3">
            {NAV_GROUPS.map((group, gi) => (
              <div key={group.label} className={cn(gi > 0 && 'mt-5')}>
                <div className="mb-1.5 px-2.5 text-[11px] font-medium text-white/35">
                  {group.label}
                </div>
                <nav className="flex flex-col gap-0.5">
                  {group.items.map(item => {
                    const active = pathname === item.href || pathname.startsWith(item.href + '/')
                    const badge = navBadge(item.badgeKey)
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          'flex h-9 items-center gap-2 rounded-md px-2.5 text-[13px] font-medium transition-colors',
                          active
                            ? 'bg-white/10 text-white'
                            : 'text-white/60 hover:bg-white/[0.06] hover:text-white',
                        )}
                      >
                        <span className="min-w-0 flex-1 truncate">{item.label}</span>
                        {badge != null && (
                          <Badge
                            variant="secondary"
                            className="h-5 min-w-5 justify-center border-0 bg-white/15 px-1.5 text-[10px] text-white"
                          >
                            {badge}
                          </Badge>
                        )}
                      </Link>
                    )
                  })}
                </nav>
              </div>
            ))}
          </ScrollArea>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b bg-card px-5 sm:px-6">
            <div className="min-w-0 flex-1">
              {title && (
                <h1 className="truncate text-[15px] font-semibold tracking-tight text-foreground">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="mt-0.5 truncate text-[12px] text-muted-foreground">{subtitle}</p>
              )}
            </div>
            <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
              {actions}
              <Separator orientation="vertical" className="mx-1 hidden h-5 sm:block" />
              <AuthBar />
              {!hideNewBrief && pathname !== '/brief' && (
                <Button asChild size="sm">
                  <Link href="/brief">New brief</Link>
                </Button>
              )}
            </div>
          </header>

          <main className="flex-1 overflow-y-auto bg-background">{children}</main>
        </div>
      </div>
    </FundGate>
  )
}
