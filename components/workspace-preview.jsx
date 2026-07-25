/**
 * Landing product preview — FreeSolo/Cursor style:
 * large window that bleeds past the fold with a soft bottom fade.
 */
export default function WorkspacePreview({ bleed = false }) {
  const rows = [
    { name: 'SCADABLE', founders: 'Ali Rahbar', src: 'Velocity', fit: 92, domain: 'scadable.com', geo: 'Canada' },
    { name: 'Photon-IV', founders: 'Sanal Sina Kamal', src: 'Velocity', fit: 88, domain: 'photon-iv.com', geo: 'Canada' },
    { name: 'Simantic', founders: 'Hong · Shahriar', src: 'Velocity', fit: 84, domain: 'simantic.dev', geo: 'Canada' },
    { name: 'Canopy', founders: 'Afraz Hemraj', src: 'Velocity', fit: 81, domain: 'getcanopywms.com', geo: 'Waterloo' },
    { name: 'Gasner', founders: 'Leon Xu', src: 'CDL', fit: 78, domain: 'gasner.ai', geo: 'Toronto' },
  ]

  const frame = (
    <div className={`m-product-frame ${bleed ? 'm-product-frame-bleed' : ''}`}>
      <div className="m-product-frame-chrome">
        <div className="flex gap-1.5" aria-hidden>
          <span className="h-2 w-2 rounded-full" style={{ background: 'rgba(15, 23, 42, 0.18)' }} />
          <span className="h-2 w-2 rounded-full" style={{ background: 'rgba(15, 23, 42, 0.14)' }} />
          <span className="h-2 w-2 rounded-full" style={{ background: 'rgba(15, 23, 42, 0.10)' }} />
        </div>
        <span className="font-mono text-[11px]" style={{ color: 'var(--m-muted)' }}>
          meridian.app/flow
        </span>
      </div>

        <div className="flex" style={{ minHeight: bleed ? 560 : 360 }}>
        <div className="m-product-sidebar !w-[148px] !items-stretch !p-3">
          <div className="mb-4 px-1">
            <div className="text-[12px] font-semibold text-white">Meridian</div>
            <div className="mt-0.5 text-[10px]" style={{ color: 'var(--m-sidebar-muted)' }}>Meridian Ventures</div>
          </div>
          {[
            { label: 'Deal Flow', active: true },
            { label: 'Discover', active: false },
            { label: 'Brief', active: false },
            { label: 'Library', active: false },
          ].map(({ label, active }) => (
            <div
              key={label}
              className={`rounded-md px-2.5 py-1.5 text-[11px] font-medium ${active ? 'bg-white/10 text-white' : 'text-white/40'}`}
            >
              {label}
            </div>
          ))}
        </div>

        <div className="min-w-0 flex-1 p-5 sm:p-6" style={{ background: 'var(--m-bg)' }}>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <div className="text-[16px] font-semibold tracking-tight" style={{ color: 'var(--m-text)' }}>
                Deal Flow
              </div>
              <div className="mt-0.5 text-[12px]" style={{ color: 'var(--m-muted)' }}>
                Meridian Ventures · campus sources
              </div>
            </div>
            <span className="m-stat-pill-success">12 new</span>
          </div>

          <div
            className="overflow-hidden border"
            style={{
              borderColor: 'var(--m-border)',
              background: 'var(--m-surface)',
              borderRadius: 'var(--m-radius)',
            }}
          >
            <div
              className="grid grid-cols-[1.4fr_64px_1fr_88px] gap-3 border-b px-4 py-2.5 text-[10px] font-medium uppercase tracking-wider"
              style={{ borderColor: 'var(--m-border)', color: 'var(--m-muted-2)', background: 'var(--m-surface-2)' }}
            >
              <span>Company</span>
              <span>Fit</span>
              <span>Source</span>
              <span />
            </div>
            {rows.map((row) => (
              <div
                key={row.name}
                className="grid grid-cols-[1.4fr_64px_1fr_88px] items-center gap-3 border-b px-4 py-3 last:border-b-0"
                style={{ borderColor: 'var(--m-border)' }}
              >
                <div className="min-w-0">
                  <div className="truncate text-[13px] font-semibold" style={{ color: 'var(--m-text)' }}>
                    {row.name}
                  </div>
                  <div className="mt-0.5 truncate text-[11px]" style={{ color: 'var(--m-muted)' }}>
                    {row.founders} · {row.domain}
                  </div>
                </div>
                <span className="m-badge-high w-fit">{row.fit}</span>
                <span
                  className="w-fit px-1.5 py-0.5 font-mono text-[10px] font-medium"
                  style={{
                    borderRadius: 'var(--m-radius-sm)',
                    border: '1px solid var(--m-accent-line)',
                    background: 'var(--m-accent-soft)',
                    color: 'var(--m-accent)',
                  }}
                >
                  {row.src}
                </span>
                <span className="m-btn-primary m-btn-sm justify-self-end">Brief</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )

  if (!bleed) {
    return <div className="relative mx-auto w-full max-w-xl lg:max-w-none">{frame}</div>
  }

  return (
    <div className="m-landing-preview relative mx-auto w-full max-w-5xl px-4 sm:px-6">
      {frame}
      <div className="m-landing-preview-fade" aria-hidden />
    </div>
  )
}
