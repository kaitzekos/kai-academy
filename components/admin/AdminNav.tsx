"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const ITEMS = [
  { href: "/admin", label: "Overview", adminOnly: true },
  { href: "/admin/lessons", label: "Lessons" },
  { href: "/admin/courses", label: "Courses" },
  { href: "/admin/library", label: "Library", adminOnly: true },
  { href: "/admin/users", label: "People", adminOnly: true },
]

export function AdminNav({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname()
  return (
    <nav aria-label={isAdmin ? "Admin" : "Teaching"}>
      <p className="mb-3 font-display text-2xl font-bold text-chalk-pink">{isAdmin ? "Admin" : "Teach"}</p>
      <ul className="flex flex-wrap gap-x-5 lg:flex-col">
        {ITEMS.filter((item) => isAdmin || !item.adminOnly).map((item) => {
          const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href)
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center text-lg decoration-4 underline-offset-8",
                  active ? "font-bold text-chalk-yellow underline" : "text-chalk no-underline hover:underline"
                )}
              >
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export function FormMessage({ state }: { state: { error?: string; ok?: string } | undefined }) {
  return (
    <p role="status" aria-live="polite" className={cn("min-h-[1.5em] font-bold", state?.error ? "text-chalk-error" : "text-chalk-green")}>
      {state?.error ?? state?.ok ?? ""}
    </p>
  )
}
