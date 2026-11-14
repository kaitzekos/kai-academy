import type { Metadata } from "next"
import Link from "next/link"
import { prisma } from "@/lib/db"
import { requireAdminPage } from "@/lib/authz"

export const metadata: Metadata = { title: "Admin" }
export const dynamic = "force-dynamic"

export default async function AdminPage() {
  await requireAdminPage()
  const [subjects, courses, lessons, drafts, people, finished, library, applications] = await Promise.all([
    prisma.subject.count(),
    prisma.course.count(),
    prisma.lesson.count({ where: { published: true } }),
    prisma.lesson.count({ where: { published: false } }),
    prisma.user.count(),
    prisma.lessonProgress.count(),
    prisma.contentItem.count(),
    prisma.user.count({ where: { wantsToTeach: true } }),
  ])

  const rows = [
    { label: "Subjects", value: subjects, href: "/admin/courses" },
    { label: "Courses", value: courses, href: "/admin/courses" },
    { label: "Published lessons", value: lessons, href: "/admin/lessons" },
    { label: "Draft lessons waiting for review", value: drafts, href: "/admin/lessons" },
    { label: "People asking to teach", value: applications, href: "/admin/users" },
    { label: "Library items", value: library, href: "/admin/library" },
    { label: "People", value: people, href: "/admin/users" },
    { label: "Lessons finished by learners", value: finished },
  ]

  return (
    <div>
      <h1 className="text-5xl sm:text-6xl">Overview</h1>
      <dl className="mt-8 max-w-2xl">
        {rows.map((r) => (
          <div key={r.label} className="flex items-baseline justify-between gap-6 border-t-2 border-dashed border-chalk-line py-4 last:border-b-2">
            <dt className="text-xl">{r.href ? <Link href={r.href}>{r.label}</Link> : r.label}</dt>
            <dd className="tabular text-3xl text-chalk-yellow">{r.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-8">
        <Link href="/admin/lessons/new" className="text-lg font-bold">Write a new lesson</Link>
      </p>
    </div>
  )
}
