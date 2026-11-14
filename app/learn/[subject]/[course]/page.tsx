import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowRight, Clock } from "lucide-react"
import { prisma } from "@/lib/db"
import { getServerSession } from "@/lib/auth-server"
import { Breadcrumbs } from "@/components/layout/Breadcrumbs"
import { Button } from "@/components/ui/button"
import { LessonStar } from "@/components/progress/LocalStars"
import { chalkVar, levelInfo } from "@/lib/levels"
import { canPreviewDraft } from "@/lib/visibility"

export const dynamic = "force-dynamic"

type Props = { params: Promise<{ subject: string; course: string }> }

async function load(subjectSlug: string, courseSlug: string) {
  const course = await prisma.course.findFirst({
    where: { slug: courseSlug, subject: { slug: subjectSlug } },
    include: { subject: true, lessons: { orderBy: { number: "asc" } } },
  })
  if (!course) return null
  // Learners see published work only; the author and admins can preview drafts.
  const preview = await canPreviewDraft([course.authorId, ...course.lessons.map((l) => l.authorId)])
  if (!course.published && !preview) return null
  return { ...course, lessons: preview ? course.lessons : course.lessons.filter((l) => l.published) }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { subject, course } = await params
  const c = await load(subject, course)
  return { title: c?.title ?? "Course" }
}

export default async function CoursePage({ params }: Props) {
  const { subject: subjectSlug, course: courseSlug } = await params
  const [course, session] = await Promise.all([load(subjectSlug, courseSlug), getServerSession()])
  if (!course) notFound()

  const progress = session?.user?.id
    ? await prisma.lessonProgress.findMany({
        where: { userId: session.user.id, lessonId: { in: course.lessons.map((l) => l.id) } },
      })
    : []
  const done = new Map(progress.map((p) => [p.lessonId, p]))
  const nextLesson = course.lessons.find((l) => !done.has(l.id)) ?? course.lessons[0]
  const color = chalkVar(course.subject.color)
  const base = `/learn/${course.subject.slug}/${course.slug}`

  return (
    <div className="mx-auto max-w-[90rem] px-4 pt-4 sm:px-8 lg:px-16">
      <Breadcrumbs items={[{ href: "/learn", label: "Subjects" }, { href: `/learn/${course.subject.slug}`, label: course.subject.name }, { label: course.title }]} />

      <div className="mt-6 grid gap-12 lg:grid-cols-[1fr_1.2fr]">
        <div className="flex flex-col gap-6">
          <h1 className="text-6xl sm:text-7xl">{course.title}</h1>
          <p className="max-w-[44ch] text-xl text-chalk-dim">{course.summary}</p>
          <p className="text-lg" style={{ color }}>
            {levelInfo(course.level).long}
            {course.sample && <span className="ml-3 rounded border-2 border-chalk-line px-2 text-base text-chalk-dim">Sample course</span>}
          </p>
          {session && (
            <p className="text-lg">
              <span className="tabular text-chalk-yellow">{done.size}</span> of <span className="tabular">{course.lessons.length}</span> lessons finished
            </p>
          )}
          {nextLesson && (
            <div>
              <Button asChild size="lg">
                <Link href={`${base}/${nextLesson.slug}`}>
                  {done.size > 0 && done.size < course.lessons.length ? "Continue" : "Start"} lesson {nextLesson.number} <ArrowRight aria-hidden />
                </Link>
              </Button>
            </div>
          )}
        </div>

        <section aria-labelledby="lessons-title">
          <h2 id="lessons-title" className="text-3xl text-chalk-pink">Lessons in this course</h2>
          {course.lessons.length === 0 ? (
            <p className="mt-4 text-lg text-chalk-dim">Lessons are on their way.</p>
          ) : (
            <ol className="mt-4">
              {course.lessons.map((l) => {
                const p = done.get(l.id)
                return (
                  <li key={l.id} className="border-t-2 border-dashed border-chalk-line last:border-b-2">
                    <Link href={`${base}/${l.slug}`} className="group grid min-h-20 grid-cols-[3.5rem_1fr_auto] items-center gap-4 py-4 no-underline">
                      <span className="font-display text-4xl font-bold text-chalk-dim tabular">{l.number}</span>
                      <span>
                        <span className="block text-2xl font-bold text-chalk group-hover:underline">
                          {l.title}
                          {!l.published && <span className="ml-3 rounded border-2 border-chalk-orange px-2 text-base text-chalk-orange">Draft</span>}
                        </span>
                        <span className="flex items-center gap-2 text-chalk-dim">
                          <Clock aria-hidden className="size-4" /> about {l.durationMinutes} minutes
                        </span>
                      </span>
                      <LessonStar lessonId={l.id} saved={p ? { score: p.score, total: p.total } : null} />
                    </Link>
                  </li>
                )
              })}
            </ol>
          )}
        </section>
      </div>
    </div>
  )
}
