import type { Metadata } from "next"
import { Breadcrumbs } from "@/components/layout/Breadcrumbs"
import { LessonEditor } from "@/components/admin/LessonEditor"
import { prisma } from "@/lib/db"
import { requireStaffPage } from "@/lib/authz"
import { courseOptions, toDraft } from "../lesson-draft"

export const metadata: Metadata = { title: "New lesson" }
export const dynamic = "force-dynamic"

export default async function NewLessonPage({ searchParams }: { searchParams: Promise<{ course?: string }> }) {
  const { course } = await searchParams
  const staff = await requireStaffPage()
  const courses = await courseOptions(staff)
  const draft = toDraft(null, course ?? "")
  if (course) {
    const last = await prisma.lesson.findFirst({ where: { courseId: course }, orderBy: { number: "desc" }, select: { number: true } })
    draft.number = (last?.number ?? 0) + 1
  }
  return (
    <div>
      <Breadcrumbs items={[{ href: "/admin/lessons", label: "Lessons" }, { label: "New lesson" }]} />
      <h1 className="mb-8 mt-2 text-5xl sm:text-6xl">New lesson</h1>
      <LessonEditor draft={draft} courses={courses} canPublish={staff.isAdmin} />
    </div>
  )
}
