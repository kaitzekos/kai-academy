import type { Metadata } from "next"
import { prisma } from "@/lib/db"
import { requireStaffPage } from "@/lib/authz"
import { Button } from "@/components/ui/button"
import { CourseForm, SubjectForm } from "@/components/admin/CourseForms"
import { chalkVar, levelInfo } from "@/lib/levels"
import { deleteCourse, deleteSubject, setCoursePublished } from "../actions"

export const metadata: Metadata = { title: "Courses" }
export const dynamic = "force-dynamic"

export default async function AdminCoursesPage() {
  const staff = await requireStaffPage()
  // Admins see every course; teachers see their own inside the full list of subjects.
  const subjects = await prisma.subject.findMany({
    orderBy: { order: "asc" },
    include: {
      courses: {
        where: staff.isAdmin ? undefined : { authorId: staff.id },
        orderBy: { order: "asc" },
        include: { _count: { select: { lessons: true } }, author: { select: { name: true } } },
      },
    },
  })
  const shown = staff.isAdmin ? subjects : subjects.filter((s) => s.courses.length)

  return (
    <div>
      <h1 className="text-5xl sm:text-6xl">{staff.isAdmin ? "Subjects and courses" : "My courses"}</h1>
      {!staff.isAdmin && (
        <p className="mt-3 max-w-[60ch] text-lg text-chalk-dim">
          A new course starts as a draft. Kai reviews it and publishes it together with its lessons.
        </p>
      )}

      <div className="mt-8 flex flex-col gap-10">
        {shown.length === 0 && <p className="text-xl text-chalk-dim">You have no courses yet. Create your first one below.</p>}
        {shown.map((s) => (
          <section key={s.id} aria-labelledby={`s-${s.id}`}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 id={`s-${s.id}`} className="text-4xl" style={{ color: chalkVar(s.color) }}>{s.name}</h2>
              {staff.isAdmin && s.courses.length === 0 && (
                <form action={deleteSubject}>
                  <input type="hidden" name="id" value={s.id} />
                  <Button type="submit" variant="danger" size="sm">Delete {s.name}</Button>
                </form>
              )}
            </div>
            <ul className="mt-3">
              {s.courses.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t-2 border-dashed border-chalk-line py-3 last:border-b-2">
                  <span className="flex-1">
                    <span className="block text-lg font-bold">{c.title}</span>
                    <span className="block text-chalk-dim">
                      {levelInfo(c.level).long} · <span className="tabular">{c._count.lessons}</span> lessons
                      {staff.isAdmin && c.author?.name ? ` · by ${c.author.name}` : ""}
                      {c.sample ? " · sample" : ""}
                    </span>
                  </span>
                  <span className={c.published ? "text-chalk-green" : "font-bold text-chalk-orange"}>{c.published ? "Published" : "Draft"}</span>
                  {staff.isAdmin && (
                    <form action={setCoursePublished}>
                      <input type="hidden" name="id" value={c.id} />
                      <input type="hidden" name="published" value={String(!c.published)} />
                      <Button type="submit" variant="outline" size="sm">
                        {c.published ? "Unpublish" : "Publish"}<span className="sr-only"> {c.title}</span>
                      </Button>
                    </form>
                  )}
                  {c._count.lessons === 0 && (
                    <form action={deleteCourse}>
                      <input type="hidden" name="id" value={c.id} />
                      <Button type="submit" variant="danger" size="sm">Delete<span className="sr-only"> {c.title}</span></Button>
                    </form>
                  )}
                </li>
              ))}
              {s.courses.length === 0 && <li className="text-chalk-dim">No courses yet. Hidden from learners until it has a lesson.</li>}
            </ul>
          </section>
        ))}
      </div>
      <p className="mt-4 text-chalk-dim">Only empty courses and subjects can be deleted, so no lessons are lost by accident.</p>

      <div className="mt-14 grid gap-12 xl:grid-cols-2">
        <section aria-labelledby="new-course" className="board-frame p-6 sm:p-8">
          <h2 id="new-course" className="mb-6 text-3xl text-chalk-pink">New course</h2>
          <CourseForm subjects={subjects.map((s) => ({ id: s.id, name: s.name }))} />
        </section>
        {staff.isAdmin && (
          <section aria-labelledby="new-subject" className="board-frame p-6 sm:p-8">
            <h2 id="new-subject" className="mb-6 text-3xl text-chalk-pink">New subject</h2>
            <SubjectForm />
          </section>
        )}
      </div>
    </div>
  )
}
