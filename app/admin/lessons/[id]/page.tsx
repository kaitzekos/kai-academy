import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { prisma } from "@/lib/db"
import { Breadcrumbs } from "@/components/layout/Breadcrumbs"
import { LessonEditor } from "@/components/admin/LessonEditor"
import { Button } from "@/components/ui/button"
import { requireStaffPage } from "@/lib/authz"
import { deleteLesson } from "../../actions"
import { courseOptions, toDraft } from "../lesson-draft"

export const metadata: Metadata = { title: "Edit lesson" }
export const dynamic = "force-dynamic"

export default async function EditLessonPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const [{ id }, { saved }] = await Promise.all([params, searchParams])
  const lesson = await prisma.lesson.findUnique({ where: { id }, include: { course: { include: { subject: true } } } })
  const staff = await requireStaffPage()
  if (!lesson || (!staff.isAdmin && lesson.authorId !== staff.id)) notFound()
  const courses = await courseOptions(staff)
  const canDelete = staff.isAdmin || !lesson.published

  return (
    <div>
      <Breadcrumbs items={[{ href: "/admin/lessons", label: "Lessons" }, { label: lesson.title }]} />
      <div className="mb-8 mt-2 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-5xl sm:text-6xl">Edit lesson</h1>
        <Link href={`/learn/${lesson.course.subject.slug}/${lesson.course.slug}/${lesson.slug}`} className="text-lg">
          {lesson.published ? "View as a learner" : "Preview this draft"}
        </Link>
      </div>
      {saved && <p role="status" className="mb-6 font-bold text-chalk-green">Lesson created.</p>}
      <LessonEditor draft={toDraft(lesson)} courses={courses} canPublish={staff.isAdmin} />

      {canDelete && <form action={deleteLesson} className="mt-16 border-t-2 border-dashed border-chalk-line pt-8">
        <input type="hidden" name="id" value={lesson.id} />
        <h2 className="font-sans text-xl font-bold">Delete this lesson</h2>
        <p className="mt-1 text-chalk-dim">This also removes every learner’s star for it. It cannot be undone.</p>
        <label className="mt-4 flex min-h-11 items-center gap-3">
          <input type="checkbox" name="confirm" required className="size-5 accent-[var(--chalk-error)]" />
          Yes, I want to delete “{lesson.title}”
        </label>
        <Button type="submit" variant="danger" className="mt-4">Delete lesson</Button>
      </form>}
    </div>
  )
}
