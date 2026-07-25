export default function WorkspacePreview({ fullBleed = false }) {
  const frame = (
    <div className="m-product-frame">
      <div className="m-product-frame-chrome">
        <div className="flex gap-1.5" aria-hidden>
          <span className="h-2 w-2 rounded-full" style={{ background: 'rgba(15, 23, 42, 0.18)' }} />
          <span className="h-2 w-2 rounded-full" style={{ background: 'rgba(15, 23, 42, 0.14)' }} />
          <span className="h-2 w-2 rounded-full" style={{ background: 'rgba(15, 23, 42, 0.10)' }} />
        </div>
        <span className="font-mono text-[11px]" style={{ color: 'var(--m-muted)' }}>
          meridian.app/flow · Meridian Ventures
        </span>
      </div>

      <div className="flex min-h-[320px] sm:min-h-[380px]">
        <div className="m-product-sidebar">
          {[
            { label: 'F', active: true },
            { label: 'B', active: false },
            { label: 'L', active: false },
            { label: 'T', active: false },
          ].map(({ label, active }) => (
            <div key={label} className={`m-product-nav-item ${active ? 'm-product-nav-active' : ''}`}>
              {label}
            </div>
          ))}
        </div>

        <div className="min-w-0 flex-1 p-5" style={{ background: 'var(--m-bg)' }}>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <div className="text-[15px] font-semibold tracking-tight" style={{ color: 'var(--m-text)', fontFamily: 'var(--m-font)' }}>Deal Flow</div>
              <div className="mt-0.5 text-[12px]" style={{ color: 'var(--m-muted)' }}>Meridian Ventures · pre-seed · campus sources</div>
            </div>
            <span className="m-stat-pill-success">12 new</span>
          </div>

          <div className="mb-3 flex flex-wrap gap-2">
            <span className="m-stat-pill m-stat-pill-accent">87% community</span>
            <span className="m-stat-pill">50 verified misses</span>
          </div>

          {[
            { name: 'SCADABLE', founders: 'Ali Rahbar', src: 'Velocity', fit: 92, domain: 'scadable.com' },
            { name: 'Photon-IV', founders: 'Sanal Sina Kamal', src: 'Velocity', fit: 88, domain: 'photon-iv.com' },
            { name: 'Simantic', founders: 'Hong · Shahriar', src: 'Velocity', fit: 84, domain: 'simantic.dev' },
          ].map((row) => (
            <div
              key={row.name}
              className="mb-2 border px-3.5 py-3"
              style={{
                borderColor: 'var(--m-border)',
                background: 'var(--m-surface)',
                borderRadius: 'var(--m-radius-sm)',
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="text-[13px] font-semibold" style={{ color: 'var(--m-text)', fontFamily: 'var(--m-font)' }}>{row.name}</div>
                    <span className="m-badge-high">{row.fit}</span>
                  </div>
                  <div className="mt-1 text-[12px]" style={{ color: 'var(--m-muted)' }}>
                    {row.founders}
                  </div>
                </div>
                <span
                  className="shrink-0 px-1.5 py-0.5 font-mono text-[10px] font-medium"
                  style={{
                    borderRadius: 'var(--m-radius-sm)',
                    border: '1px solid var(--m-accent-line)',
                    background: 'var(--m-accent-soft)',
                    color: 'var(--m-accent)',
                  }}
                >
                  {row.src}
                </span>
              </div>
              <div className="mt-1.5 font-mono text-[11px]" style={{ color: 'var(--m-muted)' }}>{row.domain}</div>
            </div>
          ))}

          <div className="mt-3 text-[12px]" style={{ color: 'var(--m-muted)' }}>
            Provenance from cohort pages — not a Crunchbase scrape.
          </div>
        </div>
      </div>
    </div>
  )

  if (fullBleed) {
    return (
      <div className="w-full border-t" style={{ borderColor: 'var(--ml-line)' }}>
        {frame}
      </div>
    )
  }

  return (
    <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
      {frame}
    </div>
  )
}
