"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { useSession, signOut } from "next-auth/react"
import { Menu, X, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { BRAND } from "@/lib/brand"
import { cn } from "@/lib/utils"
import { ComfortMenu } from "./ComfortMenu"
import { Logo } from "./Logo"

const NAV = [
  { href: "/learn", label: "Subjects" },
  { href: "/library", label: "Library" },
  { href: "/dashboard", label: "My progress" },
  { href: "/about", label: "About" },
]

function NavLink({ href, label, onClick }: { href: string; label: string; onClick?: () => void }) {
  const pathname = usePathname()
  const active = pathname === href || pathname.startsWith(`${href}/`)
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex min-h-11 items-center border-b-4 px-1 text-lg no-underline transition-colors duration-[var(--dur-fast)]",
        active ? "border-chalk-yellow font-bold text-chalk-yellow" : "border-transparent text-chalk hover:border-chalk-line"
      )}
    >
      {label}
    </Link>
  )
}

export function Header() {
  const { data: session } = useSession()
  const pathname = usePathname()
  // The menu remembers the page it was opened on, so it closes itself on navigation.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname
  const setOpen = (next: boolean | ((o: boolean) => boolean)) =>
    setOpenOn((typeof next === "function" ? next(open) : next) ? pathname : null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const initial = (session?.user.name || session?.user.email || "?").charAt(0).toUpperCase()

  const account = session ? (
    <>
      {session.user.role === "Admin" && <NavLink href="/admin" label="Admin" />}
      {session.user.role === "Instructor" && <NavLink href="/admin/lessons" label="Teach" />}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full border-2 border-chalk-pink font-display text-xl font-bold text-chalk-pink hover:bg-chalk-pink/10"
            aria-label={`Account menu for ${session.user.name || session.user.email}`}
          >
            {initial}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-56">
          <DropdownMenuLabel>
            <span className="block font-bold">{session.user.name || "Learner"}</span>
            <span className="block text-sm font-normal text-chalk-dim">{session.user.email}</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => signOut({ callbackUrl: "/" })} className="min-h-11 text-base">
            <LogOut aria-hidden /> Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  ) : (
    <>
      <NavLink href="/login" label="Sign in" />
      <Button asChild variant="outline">
        <Link href="/register">Join free</Link>
      </Button>
    </>
  )

  return (
    <header className="relative z-40">
      <div className="mx-auto flex max-w-[90rem] items-center justify-between gap-6 px-4 py-4 sm:px-8 lg:px-16">
        <Link href="/" className="text-chalk no-underline" aria-label={`${BRAND.name} home`}>
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {NAV.map((n) => <NavLink key={n.href} {...n} />)}
        </nav>
        <div className="flex items-center gap-3 md:gap-5">
          <div className="hidden items-center gap-5 md:flex">{account}</div>
          <ComfortMenu />
          <button
            ref={buttonRef}
            type="button"
            className="grid size-11 place-items-center rounded-md border-2 border-chalk/60 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X aria-hidden /> : <Menu aria-hidden />}
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        hidden={!open}
        className="absolute inset-x-0 top-full border-y-2 border-dashed border-chalk-line bg-slate px-4 pb-6 pt-2 md:hidden"
      >
        <nav aria-label="Main" className="flex flex-col gap-1">
          {NAV.map((n) => <NavLink key={n.href} {...n} />)}
        </nav>
        <div className="mt-4 flex flex-wrap items-center gap-4 border-t-2 border-dashed border-chalk-line pt-4">{account}</div>
      </div>
    </header>
  )
}
