import { BRAND } from "@/lib/brand"
import { cn } from "@/lib/utils"

/** The mark: a small board on its wooden ledge with a K chalked on it. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={className} fill="none">
      <rect x="3" y="4" width="34" height="26" rx="3" fill="var(--slate-deep)" stroke="var(--chalk)" strokeWidth="2.5" />
      <path d="M14 10v14M14 18l9-8M16.5 16l7.5 8" stroke="var(--chalk-yellow)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="1" y="32" width="38" height="5" rx="2" fill="var(--wood)" />
    </svg>
  )
}

/** nameClassName lets a tight header fold the name away and keep only the mark. */
export function Logo({ nameClassName }: { nameClassName?: string }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark className="size-9 shrink-0 sm:size-10" />
      <span className={cn("whitespace-nowrap font-display text-2xl font-bold leading-none sm:text-3xl", nameClassName)}>{BRAND.name}</span>
    </span>
  )
}
