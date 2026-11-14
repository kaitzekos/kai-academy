import { cn } from "@/lib/utils"

type MarkProps = { className?: string; draw?: boolean; color?: string }

/**
 * Hand-drawn chalk marks. With `draw`, the stroke animates in; reduced motion shows the end state.
 * `ROUGH` gives each stroke a dusty, uneven edge, using the filter defined once in ChalkDefs.
 */
const ROUGH = { filter: "url(#chalk-rough)" }

/** Rendered once in the layout: the chalk-edge filter every mark refers to. */
export function ChalkDefs() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <filter id="chalk-rough" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="grain" />
        <feDisplacementMap in="SourceGraphic" in2="grain" scale="1.6" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  )
}

export function ChalkTick({ className, draw, color = "var(--chalk-green)" }: MarkProps) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className={cn(draw && "chalk-draw", className)} fill="none" style={ROUGH}>
      <path
        d="M8 26c4 3 8 7 11 12C24 26 31 16 41 8"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ ["--len" as string]: 70 }}
      />
    </svg>
  )
}

export function ChalkCross({ className, draw, color = "var(--chalk-error)" }: MarkProps) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className={cn(draw && "chalk-draw", className)} fill="none" style={ROUGH}>
      <path d="M11 10c9 9 17 18 26 28" stroke={color} strokeWidth="5" strokeLinecap="round" style={{ ["--len" as string]: 50 }} />
      <path d="M37 11C28 19 20 28 12 37" stroke={color} strokeWidth="5" strokeLinecap="round" style={{ ["--len" as string]: 50 }} />
    </svg>
  )
}

export function ChalkStar({ className, draw, color = "var(--chalk-yellow)" }: MarkProps) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className={cn(draw && "chalk-draw", className)} fill="none" style={ROUGH}>
      <path
        d="M24 5l5.6 12.4 13.4 1.4-10 9 2.9 13.2L24 34.3 12.1 41l2.9-13.2-10-9 13.4-1.4z"
        stroke={color}
        strokeWidth="3.5"
        strokeLinejoin="round"
        style={{ ["--len" as string]: 160 }}
      />
    </svg>
  )
}

/** A wobbly chalk underline sized to its parent. */
export function ChalkUnderline({ className, draw, color = "var(--chalk-yellow)" }: MarkProps) {
  return (
    <svg viewBox="0 0 300 16" preserveAspectRatio="none" aria-hidden className={cn(draw && "chalk-draw", className)} fill="none" style={ROUGH}>
      <path d="M3 10c50-6 98-7 146-4s100 3 148-3" stroke={color} strokeWidth="5" strokeLinecap="round" style={{ ["--len" as string]: 320 }} />
    </svg>
  )
}
