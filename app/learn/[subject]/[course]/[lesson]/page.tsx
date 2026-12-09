import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { access } from "fs/promises"
import { join } from "path"
import { ArrowLeft } from "lucide-react"
import { prisma } from "@/lib/db"
import { LessonPlayer } from "@/components/lesson/LessonPlayer"
import { chalkVar, levelInfo } from "@/lib/levels"
import { parseActivity, parseSlides, parseTranscript } from "@/lib/lesson-types"
import { canPreviewDraft } from "@/lib/visibility"

export const dynamic = "force-dynamic"

type Props = { params: Promise<{ subject: string; course: string; lesson: string }> }

async function load(subject: string, course: string, lesson: string) {
  const found = await prisma.lesson.findFirst({
    where: { slug: lesson, course: { slug: course, subject: { slug: subject } } },
    include: { author: { select: { name: true } }, course: { include: { subject: true, resources: true } } },
  })
  if (!found) return null
  // Learners see published lessons only; the author and admins can preview drafts.
  const live = found.published && found.course.published
  if (!live && !(await canPreviewDraft([found.authorId, found.course.authorId]))) return null
  return { ...found, live }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await params
  const l = await load(p.subject, p.course, p.lesson)
  return { title: l?.title ?? "Lesson", description: l?.summary ?? undefined }
}

const TYPE_LABEL: Record<string, string> = { TrainingModule: "Training module", Book: "Book", Workbook: "Workbook", LabManual: "Lab manual" }
const tag = "rounded border-2 px-2 text-base"

/**
 * The lesson workspace. `data-lesson-workspace` switches the page to a one-screen
 * layout (see globals.css): lecture left, activity right, materials docked below.
 */
export default async function LessonPage({ params }: Props) {
  const p = await params
  const lesson = await load(p.subject, p.course, p.lesson)
  if (!lesson) notFound()

  const { course } = lesson
  const base = `/learn/${course.subject.slug}/${course.slug}`
  const next = await prisma.lesson.findFirst({
    where: { courseId: course.id, published: true, number: { gt: lesson.number } },
    orderBy: { number: "asc" },
    select: { slug: true },
  })

  // Like the library: a resource whose file is not uploaded yet is listed without a broken link.
  const resources = await Promise.all(
    course.resources.map(async (r) => ({
      id: r.id,
      title: r.title,
      type: TYPE_LABEL[r.type] ?? r.type,
      hasFile: await access(join(process.cwd(), "public", "content", r.filePath)).then(() => true, () => false),
    }))
  )

  return (
    <div data-lesson-workspace className="mx-auto flex w-full max-w-[100rem] flex-col px-4 sm:px-8 lg:px-12">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-1 border-b-2 border-dashed border-chalk-line pb-3">
        <Link href={base} className="inline-flex min-h-11 items-center gap-2 text-chalk-dim hover:text-chalk">
          <ArrowLeft aria-hidden className="size-5" /> {course.title}
        </Link>
        <h1 className="min-w-0 flex-1 basis-80 text-xl sm:text-2xl lg:text-3xl">
          <span className="tabular text-chalk-dim">{lesson.number}.</span> {lesson.title}
        </h1>
        <p className="flex flex-wrap items-center gap-x-3 max-md:hidden">
          {!lesson.live && <span className={`${tag} border-chalk-orange font-bold text-chalk-orange`}>Draft preview</span>}
          {course.sample && <span className={`${tag} border-chalk-line text-chalk-dim`}>Sample lesson</span>}
          <span style={{ color: chalkVar(course.subject.color) }}>
            {course.subject.name} · {levelInfo(course.level).short} · about {lesson.durationMinutes} min
          </span>
          {lesson.author?.name && <span className="text-chalk-dim">Taught by {lesson.author.name}</span>}
        </p>
      </header>

      <LessonPlayer
        lesson={{
          // A draft preview is not a real attempt, so it saves no star.
          id: lesson.live ? lesson.id : "",
          title: lesson.title,
          videoUrl: lesson.videoUrl,
          captionsUrl: lesson.captionsUrl,
          slides: parseSlides(lesson.slides),
          transcript: parseTranscript(lesson.transcript),
          notes: lesson.notes,
          activity: parseActivity(lesson.activity),
        }}
        resources={resources}
        nextHref={next ? `${base}/${next.slug}` : undefined}
      />
    </div>
  )
}
