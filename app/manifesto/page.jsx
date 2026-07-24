'use client'

import { useEffect } from 'react'

/** Serves the print-ready one-pager from /public/manifesto.html */
export default function ManifestoRedirect() {
  useEffect(() => {
    window.location.replace('/manifesto.html')
  }, [])

  return (
    <div className="flex min-h-screen items-center justify-center" style={{ background: 'var(--m-bg)' }}>
      <p className="text-[13px]" style={{ color: 'var(--m-muted)' }}>
        Opening manifesto…{' '}
        <a href="/manifesto.html" className="underline">Open</a>
      </p>
    </div>
  )
}
