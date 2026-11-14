import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { prisma } from "@/lib/db"
import { Breadcrumbs } from "@/components/layout/Breadcrumbs"
import { LevelRuler } from "@/components/chalk/LevelRuler"
import { chalkVar, isLevel, levelInfo } from "@/lib/levels"
import { VISIBLE_COURSE } from "@/lib/visibility"

export const dynamic = "force-dynamic"

type Props = { params: Promise<{ subject: string }>; searchParams: Promise<{ level?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { subject } = await params
  const s = await prisma.subject.findUnique({ where: { slug: subject }, select: { name: true } })
  return { title: s?.name ?? "Subject" }
}

export default async function SubjectPage({ params, searchParams }: Props) {
  const [{ subject: slug }, { level: raw }] = await Promise.all([params, searchParams])
  const level = isLevel(raw) ? raw : null
  const subject = await prisma.subject.findUnique({
    where: { slug },
    include: {
      courses: {
        where: { ...VISIBLE_COURSE, ...(level ? { level } : {}) },
        orderBy: [{ order: "asc" }],
        include: { lessons: { where: { published: true }, orderBy: { number: "asc" }, select: { slug: true, title: true, number: true } } },
      },
    },
  })
  if (!subject) notFound()
  const color = chalkVar(subject.color)

  return (
    <div className="mx-auto max-w-[90rem] px-4 pt-4 sm:px-8 lg:px-16">
      <Breadcrumbs items={[{ href: "/learn", label: "Subjects" }, { label: subject.name }]} />
      <h1 className="mt-4 text-[clamp(2.5rem,11vw,6rem)]" style={{ color }}>{subject.name}</h1>
      <p className="mt-4 max-w-[50ch] text-xl text-chalk-dim">{subject.description}</p>
      <div className="mt-8 max-w-3xl">
        <LevelRuler current={level} hrefFor={(l) => `/learn/${slug}?level=${l}`} label="Show one level" allHref={`/learn/${slug}`} />
      </div>

      {subject.courses.length === 0 ? (
        <p className="mt-14 text-2xl text-chalk-dim">No {subject.name.toLowerCase()} courses {level ? "at this level " : ""}yet.</p>
      ) : (
        <ul className="mt-14 grid gap-14 lg:grid-cols-2">
          {subject.courses.map((c) => (
            <li key={c.id} className="flex flex-col gap-4 border-t-4 pt-6" style={{ borderColor: color }}>
              <h2 className="text-4xl">
                <Link href={`/learn/${slug}/${c.slug}`} className="text-chalk no-underline hover:underline">{c.title}</Link>
              </h2>
              <p className="text-lg text-chalk-dim">{c.summary}</p>
              <p className="text-chalk-dim">{levelInfo(c.level).long}{c.sample ? " · sample course" : ""}</p>
              {c.lessons.length > 0 && (
                <ol className="mt-2 space-y-1">
                  {c.lessons.map((l) => (
                    <li key={l.slug} className="flex gap-3 text-lg">
                      <span className="tabular text-chalk-dim">{l.number}.</span>
                      <Link href={`/learn/${slug}/${c.slug}/${l.slug}`} className="text-chalk underline-offset-4 hover:underline">
                        {l.title}
                      </Link>
                    </li>
                  ))}
                </ol>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
