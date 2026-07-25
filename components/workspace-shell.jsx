'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  BriefcaseBusiness,
  Compass,
  FileText,
  Library,
  Crosshair,
  GraduationCap,
  ShieldCheck,
  Settings,
  Plus,
} from 'lucide-react'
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
      { href: '/flow', label: 'Deal Flow', icon: BriefcaseBusiness, badgeKey: 'pendingReview' },
      { href: '/discover', label: 'Discover', icon: Compass },
      { href: '/brief', label: 'Brief', icon: FileText },
      { href: '/library', label: 'Library', icon: Library, badgeKey: 'pendingReview' },
      { href: '/thesis', label: 'Thesis', icon: Crosshair, badgeKey: 'reviewedCount' },
    ],
  },
  {
    label: 'Firm',
    items: [
      { href: '/schools', label: 'Schools', icon: GraduationCap },
      { href: '/pilot', label: 'Coverage', icon: ShieldCheck },
      { href: '/fund', label: 'Settings', icon: Settings },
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
      <div className="flex h-screen overflow-hidden bg-[#f4f5f7]">
        {/* Ink rail — Quiet Capital, not Stripe light gray */}
        <aside className="flex w-[232px] shrink-0 flex-col border-r border-white/10 bg-[#0c1118]">
          <div className="border-b border-white/10 px-3.5 py-4">
            <Link href="/" className="mb-3.5 flex items-center gap-2.5 px-0.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-[#1a4537] text-[12px] font-semibold tracking-tight text-white">
                M
              </span>
              <span className="text-[15px] font-semibold tracking-tight text-white">Meridian</span>
            </Link>
            <FundSwitcher variant="sidebar" onChange={refreshSnap} />
          </div>

          <ScrollArea className="flex-1 px-2.5 py-3">
            {NAV_GROUPS.map((group, gi) => (
              <div key={group.label} className={cn(gi > 0 && 'mt-6')}>
                <div className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-white/30">
                  {group.label}
                </div>
                <nav className="flex flex-col gap-0.5">
                  {group.items.map(item => {
                    const active = pathname === item.href || pathname.startsWith(item.href + '/')
                    const badge = navBadge(item.badgeKey)
                    const Icon = item.icon
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          'group flex h-9 items-center gap-2.5 rounded-md px-2.5 text-[13px] font-medium transition-colors',
                          active
                            ? 'bg-white/10 text-white'
                            : 'text-white/55 hover:bg-white/[0.05] hover:text-white',
                        )}
                      >
                        <Icon
                          className={cn(
                            'h-4 w-4 shrink-0',
                            active ? 'text-white' : 'text-white/35 group-hover:text-white/60',
                          )}
                        />
                        <span className="min-w-0 flex-1 truncate">{item.label}</span>
                        {badge != null && (
                          <Badge
                            variant="secondary"
                            className="h-5 min-w-5 justify-center border-0 bg-white/12 px-1.5 text-[10px] font-semibold text-white"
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

        <div className="flex min-w-0 flex-1 flex-col bg-[#f4f5f7]">
          <header className="flex h-[52px] shrink-0 items-center justify-between gap-3 border-b border-[#e2e5ea] bg-[#f4f5f7] px-5">
            <div className="min-w-0 flex-1">
              {title && (
                <div className="flex min-w-0 items-baseline gap-2">
                  <h1 className="truncate text-[15px] font-semibold tracking-tight text-[#0b1220]">
                    {title}
                  </h1>
                  {subtitle && (
                    <p className="truncate text-[12px] text-[#5c677a]">{subtitle}</p>
                  )}
                </div>
              )}
            </div>
            <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
              {actions}
              {(actions || !hideNewBrief) && (
                <Separator orientation="vertical" className="mx-1 hidden h-4 sm:block" />
              )}
              <AuthBar />
              {!hideNewBrief && pathname !== '/brief' && (
                <Button asChild size="sm" className="bg-[#1a4537] hover:bg-[#123328]">
                  <Link href="/brief">
                    <Plus className="h-3.5 w-3.5" />
                    New brief
                  </Link>
                </Button>
              )}
            </div>
          </header>

          <main className="flex-1 overflow-y-auto">{children}</main>
        </div>
      </div>
    </FundGate>
  )
}
