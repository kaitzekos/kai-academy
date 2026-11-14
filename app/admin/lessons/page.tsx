import type { Metadata } from "next"
import Link from "next/link"
import { Plus } from "lucide-react"
import { prisma } from "@/lib/db"
import { requireStaffPage } from "@/lib/authz"
import { Button } from "@/components/ui/button"
import { chalkVar, levelInfo } from "@/lib/levels"

export const metadata: Metadata = { title: "Lessons" }
export const dynamic = "force-dynamic"

const draftTag = "rounded border-2 border-chalk-orange px-2 text-sm font-bold text-chalk-orange"

export default async function AdminLessonsPage() {
  const staff = await requireStaffPage()
  // Admins see every course; teachers see the courses they created.
  const courses = await prisma.course.findMany({
    where: staff.isAdmin ? undefined : { authorId: staff.id },
    orderBy: [{ subject: { order: "asc" } }, { order: "asc" }],
    include: { subject: true, lessons: { orderBy: { number: "asc" }, include: { author: { select: { name: true } } } } },
  })

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-5xl sm:text-6xl">{staff.isAdmin ? "Lessons" : "My lessons"}</h1>
        {courses.length > 0 && (
          <Button asChild>
            <Link href="/admin/lessons/new"><Plus aria-hidden /> New lesson</Link>
          </Button>
        )}
      </div>
      {!staff.isAdmin && (
        <p className="mt-3 max-w-[60ch] text-lg text-chalk-dim">
          Everything you save is a draft. Kai reviews it and publishes it, and it then shows your name as the teacher.
        </p>
      )}

      {courses.length === 0 ? (
        <p className="mt-8 text-xl text-chalk-dim">
          Lessons live inside courses. <Link href="/admin/courses">Create a course</Link> first.
        </p>
      ) : (
        <div className="mt-8 flex flex-col gap-10">
          {courses.map((c) => (
            <section key={c.id} aria-labelledby={`course-${c.id}`}>
              <h2 id={`course-${c.id}`} className="flex flex-wrap items-center gap-x-3 font-sans text-2xl font-bold">
                {c.title}
                <span className="font-normal" style={{ color: chalkVar(c.subject.color) }}>
                  {c.subject.name} · {levelInfo(c.level).short}
                </span>
                {!c.published && <span className={draftTag}>Course is a draft</span>}
              </h2>
              {c.lessons.length === 0 ? (
                <p className="mt-2 text-chalk-dim">No lessons yet.</p>
              ) : (
                <ol className="mt-3">
                  {c.lessons.map((l) => (
                    <li key={l.id} className="flex flex-wrap items-center gap-x-4 border-t-2 border-dashed border-chalk-line py-3 last:border-b-2">
                      <span className="tabular w-8 text-chalk-dim">{l.number}</span>
                      <Link href={`/admin/lessons/${l.id}`} className="flex-1 text-lg font-bold">{l.title}</Link>
                      {staff.isAdmin && l.author?.name && <span className="text-chalk-dim">by {l.author.name}</span>}
                      {!l.published && <span className={draftTag}>Draft</span>}
                      <Link href={`/learn/${c.subject.slug}/${c.slug}/${l.slug}`} className="text-chalk-dim">
                        Preview<span className="sr-only"> {l.title}</span>
                      </Link>
                    </li>
                  ))}
                </ol>
              )}
              <p className="mt-3">
                <Link href={`/admin/lessons/new?course=${c.id}`} className="text-chalk-dim">Add a lesson to {c.title}</Link>
              </p>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
