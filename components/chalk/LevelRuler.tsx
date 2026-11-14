import Link from "next/link"
import { LEVELS, type LevelId } from "@/lib/levels"
import { cn } from "@/lib/utils"

/**
 * One Kindergarten-to-doctorate ruler. The chosen level is a solid yellow chalk line;
 * the rest stay dashed. Each segment is a real link so it works without JavaScript.
 */
export function LevelRuler({
  current,
  hrefFor,
  label = "Choose your level",
  allHref,
}: {
  current?: LevelId | null
  hrefFor: (level: LevelId) => string
  label?: string
  allHref?: string
}) {
  return (
    <nav aria-label={label}>
      <p className="mb-3 font-bold text-chalk-dim">{label}</p>
      <ul className="grid grid-cols-3 gap-x-1 gap-y-4 sm:grid-cols-6">
        {LEVELS.map((level) => {
          const on = current === level.id
          return (
            <li key={level.id}>
              <Link
                href={hrefFor(level.id)}
                aria-current={on ? "page" : undefined}
                title={level.long}
                className={cn(
                  "group block min-h-11 border-t-4 pt-2 text-base no-underline transition-colors duration-[var(--dur-fast)]",
                  on
                    ? "border-solid border-chalk-yellow font-bold text-chalk-yellow"
                    : "border-dashed border-chalk-line text-chalk hover:border-chalk-dim"
                )}
              >
                {level.short}
                <span className="sr-only">: {level.long}</span>
              </Link>
            </li>
          )
        })}
      </ul>
      {allHref && current && (
        <Link href={allHref} className="mt-3 inline-block text-chalk-dim underline hover:text-chalk">
          Show every level
        </Link>
      )}
    </nav>
  )
}
