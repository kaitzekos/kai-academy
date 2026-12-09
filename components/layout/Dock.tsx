"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BookOpen, House, Library, Star } from "lucide-react"

const ITEMS = [
  { href: "/", label: "Home", Icon: House },
  { href: "/learn", label: "Subjects", Icon: BookOpen },
  { href: "/library", label: "Library", Icon: Library },
  { href: "/dashboard", label: "Progress", Icon: Star },
]

/**
 * Phones only: the main places, within reach of a thumb, on a pane of glass that floats
 * over the bottom of the board. It repeats the header menu (same places, same order), so
 * nothing lives only here. Lessons hide it: a lesson keeps the whole screen (globals.css).
 */
export function Dock() {
  const pathname = usePathname()
  return (
    <nav aria-label="Shortcuts" className="dock glass-pill md:hidden">
      <ul className="glass-pill-row">
        {ITEMS.map(({ href, label, Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`)
          return (
            <li key={href}>
              <Link href={href} aria-current={active ? "page" : undefined} className="pill-link">
                <Icon aria-hidden strokeWidth={active ? 2.5 : 2} />
                <span>{label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
