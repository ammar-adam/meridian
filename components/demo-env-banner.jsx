'use client'

import { useEffect, useState } from 'react'
import { DEMO_LABEL, isDemoHost } from '@/lib/app-url'

export default function DemoEnvBanner() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    setShow(isDemoHost(window.location.hostname))
  }, [])

  if (!show) return null

  return (
    <div className="border-b border-[#e2e5ea] bg-[#f4f5f7] px-4 py-1 text-center text-[11px] text-[#8a93a3]">
      {DEMO_LABEL}
      <span> · feedback build</span>
    </div>
  )
}
