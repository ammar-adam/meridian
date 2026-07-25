import Link from 'next/link'
import { Button } from '@/components/ui/button'

/**
 * Inline empty state — Affinity-style, left-aligned in the content region.
 * No centered brochure card or numbered step lists.
 */
export default function EmptyState({
  title,
  description,
  primaryHref,
  primaryLabel,
  onPrimary,
  secondaryHref,
  secondaryLabel,
}) {
  return (
    <div className="flex flex-col items-start py-16">
      {title && (
        <h2 className="text-[15px] font-semibold tracking-tight text-foreground">{title}</h2>
      )}
      {description && (
        <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}

      {(primaryHref || onPrimary || secondaryHref) && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {onPrimary && primaryLabel && (
            <Button type="button" size="sm" onClick={onPrimary}>
              {primaryLabel}
            </Button>
          )}
          {!onPrimary && primaryHref && (
            <Button asChild size="sm">
              <Link href={primaryHref}>{primaryLabel}</Link>
            </Button>
          )}
          {secondaryHref && (
            <Button asChild size="sm" variant="outline">
              <Link href={secondaryHref}>{secondaryLabel}</Link>
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
