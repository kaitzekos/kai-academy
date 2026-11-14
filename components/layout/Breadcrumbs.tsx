import Link from "next/link"
import { ChevronRight } from "lucide-react"

export function Breadcrumbs({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-chalk-dim">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-2">
            {i > 0 && <ChevronRight aria-hidden className="size-4" />}
            {item.href ? (
              <Link href={item.href} className="inline-flex min-h-11 items-center text-chalk-dim hover:text-chalk">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-chalk">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
