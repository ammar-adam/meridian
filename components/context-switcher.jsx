'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import {
  getAllFunds,
  getFundProfile,
  getActiveStrategy,
  setActiveFundId,
  setActiveStrategyId,
  ensureActiveFund,
} from '@/lib/fund-profile'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

function useFundContext(onChange) {
  const [funds, setFunds] = useState([])
  const [activeId, setActiveId] = useState('')
  const [strategyId, setStrategyId] = useState('')
  const [fund, setFund] = useState(null)

  useEffect(() => {
    function load() {
      ensureActiveFund()
      const list = getAllFunds()
      const active = getFundProfile()
      setFunds(list)
      setFund(active)
      setActiveId(active?.id || '')
      setStrategyId(active?.activeStrategyId || getActiveStrategy(active)?.id || '')
    }
    load()
    window.addEventListener('meridian-context-change', load)
    return () => window.removeEventListener('meridian-context-change', load)
  }, [])

  function changeFirm(id) {
    if (!id) return
    setActiveFundId(id)
    const next = getFundProfile(id)
    setActiveId(id)
    setFund(next)
    setStrategyId(next?.activeStrategyId || getActiveStrategy(next)?.id || '')
    onChange?.()
  }

  function changeVehicle(id) {
    if (!id) return
    setActiveStrategyId(id)
    setStrategyId(id)
    setFund(getFundProfile())
    onChange?.()
  }

  return { funds, fund, activeId, strategyId, changeFirm, changeVehicle }
}

/** Firm + vehicle pickers — the mandate context for every workspace surface. */
export function FundSwitcher({ onChange, variant = 'bar' }) {
  const { funds, fund, activeId, strategyId, changeFirm, changeVehicle } = useFundContext(onChange)
  const strategies = fund?.strategies || []
  const sidebar = variant === 'sidebar'

  if (funds.length === 0) {
    return (
      <div className={sidebar ? 'space-y-1.5' : 'flex flex-wrap items-center gap-2'}>
        <span className={sidebar ? 'text-[12px] text-white/40' : 'text-[12px] text-muted-foreground'}>
          No firm yet
        </span>
        <Button
          asChild
          size="sm"
          variant={sidebar ? 'ghost' : 'outline'}
          className={sidebar ? 'h-7 px-2 text-white/80 hover:bg-white/10 hover:text-white' : 'h-7'}
        >
          <Link href="/fund/setup">Add firm</Link>
        </Button>
      </div>
    )
  }

  if (sidebar) {
    return (
      <div className="space-y-1.5">
        <Select value={activeId} onValueChange={changeFirm}>
          <SelectTrigger
            aria-label="Active firm"
            className="h-9 border-white/12 bg-white/[0.06] text-[12px] font-medium text-white shadow-none focus:ring-white/20 [&>svg]:text-white/45"
          >
            <SelectValue placeholder="Select firm" />
          </SelectTrigger>
          <SelectContent>
            {funds.map(f => (
              <SelectItem key={f.id} value={f.id}>{f.fundName}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {strategies.length > 1 && (
          <Select value={strategyId || strategies[0]?.id} onValueChange={changeVehicle}>
            <SelectTrigger
              aria-label="Active fund vehicle"
              className="h-8 border-white/10 bg-white/[0.04] text-[11px] text-white/70 shadow-none focus:ring-white/20 [&>svg]:text-white/35"
            >
              <SelectValue placeholder="Vehicle" />
            </SelectTrigger>
            <SelectContent>
              {strategies.map(s => (
                <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-wrap items-end gap-2">
      <div className="flex flex-col gap-1">
        <span className="text-[10px] font-medium text-muted-foreground">Firm</span>
        <Select value={activeId} onValueChange={changeFirm}>
          <SelectTrigger className="h-8 min-w-[180px] text-[12px]" aria-label="Active firm">
            <SelectValue placeholder="Select firm" />
          </SelectTrigger>
          <SelectContent>
            {funds.map(f => (
              <SelectItem key={f.id} value={f.id}>{f.fundName}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {strategies.length > 1 && (
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-medium text-muted-foreground">Vehicle</span>
          <Select value={strategyId || strategies[0]?.id} onValueChange={changeVehicle}>
            <SelectTrigger className="h-8 min-w-[160px] text-[12px]" aria-label="Active fund vehicle">
              <SelectValue placeholder="Vehicle" />
            </SelectTrigger>
            <SelectContent>
              {strategies.map(s => (
                <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <Button asChild size="sm" variant="ghost" className={cn('mb-0.5')}>
        <Link href="/fund/setup">Add firm</Link>
      </Button>
    </div>
  )
}

export function StrategySwitcher() {
  return null
}

export function ActiveContextLabel() {
  const [label, setLabel] = useState('')

  useEffect(() => {
    function load() {
      const f = getFundProfile()
      const s = getActiveStrategy(f)
      if (!f) { setLabel('Select firm…'); return }
      setLabel(s && s.name !== 'Primary' ? `${f.fundName} · ${s.name}` : f.fundName)
    }
    load()
    window.addEventListener('meridian-context-change', load)
    return () => window.removeEventListener('meridian-context-change', load)
  }, [])

  if (!label) return null
  return <span className="truncate text-[11px] text-muted-foreground">{label}</span>
}
