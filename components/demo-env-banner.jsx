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
    <div className="border-b border-[#e5e7eb] bg-white px-4 py-1 text-center text-[11px] text-[#9ca3af]">
      {DEMO_LABEL}
      <span> · feedback build</span>
    </div>
  )
}
