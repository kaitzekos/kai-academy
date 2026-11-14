import Link from "next/link"
import { prisma } from "@/lib/db"
import { BRAND } from "@/lib/brand"
import { chalkVar } from "@/lib/levels"
import { VISIBLE_SUBJECT } from "@/lib/visibility"
import { HideOn } from "./HideOn"

const SITE_LINKS = [
  { href: "/about", label: "About" },
  { href: "/support", label: "Support" },
  { href: "/contact", label: "Contact" },
  { href: "/accessibility", label: "Accessibility" },
  { href: "/privacy", label: "Privacy" },
]

/** The wooden chalk ledge under the board. It holds the subjects like sticks of chalk. */
export async function Footer() {
  const subjects = await prisma.subject
    .findMany({ where: VISIBLE_SUBJECT, orderBy: { order: "asc" }, select: { slug: true, name: true, color: true } })
    .catch(() => [])

  return (
    <footer className="ledge mt-24">
      <div className="mx-auto max-w-[90rem] px-4 py-8 sm:px-8 lg:px-16">
        {/* Left off the home page, whose own ledge and closing list already hold the subjects. */}
        <HideOn path="/">
        <nav aria-label="Subjects">
          <ul className="flex flex-wrap gap-x-8 gap-y-3">
            {subjects.map((s) => (
              <li key={s.slug}>
                <Link href={`/learn/${s.slug}`} className="inline-flex min-h-11 items-center gap-3 text-lg font-bold text-wood-ink no-underline hover:underline">
                  <span aria-hidden className="chalk-stick" style={{ background: chalkVar(s.color) }} />
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-6 border-t-2 border-wood-dark" />
        </HideOn>

        <div className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Made by <strong>{BRAND.creator}</strong>, {BRAND.creatorRole}. Free for everyone, run by volunteers.
          </p>
          <nav aria-label="Site">
            <ul className="flex flex-wrap gap-x-6">
              {SITE_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="inline-flex min-h-11 items-center text-wood-ink">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <p className="mt-4 text-sm leading-relaxed">
          Lessons are shared under <a href={BRAND.lessonLicence.url} className="text-wood-ink">{BRAND.lessonLicence.name}</a>.
          The site’s code is open source under <a href={BRAND.codeLicence.url} className="text-wood-ink">{BRAND.codeLicence.name}</a>
          {" "}(<a href={BRAND.sourceUrl} className="text-wood-ink">source code</a>). Library books keep their own copyright.
          {/* Left off the Support page: the UN does not allow its SDG branding beside requests for money. */}
          <HideOn path="/support">
            {" "}
            Our work supports <Link href="/about#goals" className="text-wood-ink">UN Sustainable Development Goals 4, 10 and 17</Link>.
          </HideOn>
        </p>
      </div>
    </footer>
  )
}
