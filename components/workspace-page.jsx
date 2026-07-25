import { cn } from '@/lib/utils'

/**
 * Content wrapper for workspace views — denser Affinity-style padding.
 * Cards are opt-in via WorkspaceSection; data pages stay bare.
 */
export default function WorkspacePage({ children, width = 'default', className = '' }) {
  const widthClass = {
    narrow: 'mx-auto w-full max-w-lg px-4 py-5 sm:px-6',
    default: 'mx-auto w-full max-w-5xl px-4 py-5 sm:px-6',
    medium: 'mx-auto w-full max-w-3xl px-4 py-5 sm:px-6',
    wide: 'mx-auto w-full max-w-6xl px-4 py-5 sm:px-6',
    full: 'w-full px-4 py-4 sm:px-5',
  }[width] ?? 'mx-auto w-full max-w-5xl px-4 py-5 sm:px-6'

  return <div className={cn(widthClass, className)}>{children}</div>
}

export function WorkspaceSection({
  title,
  description,
  actions,
  children,
  className = '',
  /** Prefer bare for tables; pass panel for forms. Default wraps in a quiet panel for legacy pages. */
  bare = false,
  panel = false,
}) {
  const wrapped = panel || !bare
  const body = wrapped ? (
    <div className="rounded-lg border bg-card p-5 shadow-sm">{children}</div>
  ) : (
    children
  )

  return (
    <section className={cn('mb-6 last:mb-0', className)}>
      {(title || actions) && (
        <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {title && (
              <h2 className="text-[13px] font-semibold tracking-tight text-foreground">{title}</h2>
            )}
            {description && (
              <p className="mt-0.5 text-[12px] text-muted-foreground">{description}</p>
            )}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-1.5">{actions}</div>}
        </div>
      )}
      {body}
    </section>
  )
}
