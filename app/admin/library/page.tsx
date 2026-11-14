import type { Metadata } from "next"
import { prisma } from "@/lib/db"
import { requireAdminPage } from "@/lib/authz"
import { ContentManager } from "@/components/admin/ContentManager"
import { courseOptions } from "../lessons/lesson-draft"

export const metadata: Metadata = { title: "Library · Admin" }
export const dynamic = "force-dynamic"

export default async function AdminLibraryPage() {
  await requireAdminPage()
  const [items, courses] = await Promise.all([
    prisma.contentItem.findMany({ orderBy: { createdAt: "desc" }, include: { course: { select: { title: true } } } }),
    courseOptions(),
  ])
  return (
    <div>
      <h1 className="mb-4 text-5xl sm:text-6xl">Library</h1>
      <ContentManager
        items={items.map((i) => ({ id: i.id, title: i.title, type: i.type, publicationType: i.publicationType, gradeLevel: i.gradeLevel, course: i.course?.title ?? null }))}
        courses={courses}
      />
    </div>
  )
}
