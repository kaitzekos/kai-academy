import type { Metadata } from "next"
import Link from "next/link"
import { prisma } from "@/lib/db"
import { LevelRuler } from "@/components/chalk/LevelRuler"
import { chalkVar, isLevel, levelInfo } from "@/lib/levels"
import { VISIBLE_COURSE } from "@/lib/visibility"

export const metadata: Metadata = { title: "Subjects" }
export const dynamic = "force-dynamic"

export default async function LearnPage({ searchParams }: { searchParams: Promise<{ level?: string }> }) {
  const { level: raw } = await searchParams
  const level = isLevel(raw) ? raw : null
  const courseWhere = { ...VISIBLE_COURSE, ...(level ? { level } : {}) }

  const subjects = await prisma.subject.findMany({
    where: { courses: { some: courseWhere } },
    orderBy: { order: "asc" },
    include: {
      courses: {
        where: courseWhere,
        orderBy: { order: "asc" },
        include: { _count: { select: { lessons: { where: { published: true } } } } },
      },
    },
  })

  return (
    <div className="mx-auto max-w-[90rem] px-4 pt-8 sm:px-8 lg:px-16">
      <h1 className="text-6xl sm:text-7xl">{level ? `Lessons for ${levelInfo(level).long}` : "Every subject"}</h1>
      <div className="mt-8 max-w-3xl">
        <LevelRuler current={level} hrefFor={(l) => `/learn?level=${l}`} label="Show one level" allHref="/learn" />
      </div>

      {subjects.length === 0 ? (
        <p className="mt-16 text-2xl text-chalk-dim">
          {level ? "No courses at this level yet. " : "The first lessons are on their way. "}
          {level && <Link href="/learn" className="text-chalk underline">See every level</Link>}
        </p>
      ) : (
        <div className="mt-14 flex flex-col gap-16">
          {subjects.map((s) => (
            <section key={s.id} aria-labelledby={`subject-${s.slug}`}>
              <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
                <h2 id={`subject-${s.slug}`} className="text-5xl" style={{ color: chalkVar(s.color) }}>
                  <Link href={`/learn/${s.slug}`} className="no-underline hover:underline">{s.name}</Link>
                </h2>
                <p className="text-lg text-chalk-dim">{s.description}</p>
              </div>
              <ul className="mt-6">
                {s.courses.map((c) => (
                  <li key={c.id} className="border-t-2 border-dashed border-chalk-line last:border-b-2">
                    <Link
                      href={`/learn/${s.slug}/${c.slug}`}
                      className="group grid min-h-20 gap-x-8 gap-y-1 py-4 no-underline sm:grid-cols-[1fr_auto_auto] sm:items-center"
                    >
                      <span>
                        <span className="block text-2xl font-bold text-chalk group-hover:underline">{c.title}</span>
                        <span className="block text-chalk-dim">{c.summary}</span>
                      </span>
                      <span className="text-chalk-dim">
                        {levelInfo(c.level).long}
                        {c.sample ? " · sample" : ""}
                      </span>
                      <span className="tabular text-chalk-dim">
                        {c._count.lessons} {c._count.lessons === 1 ? "lesson" : "lessons"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
