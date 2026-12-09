import { NextResponse, type NextRequest } from "next/server"
import { prisma } from "@/lib/db"
import { levelInfo } from "@/lib/levels"
import { parseActivity, parseSlides, parseTranscript } from "@/lib/lesson-types"
import { canPreviewDraft } from "@/lib/visibility"
import { notesPdf, transcriptPdf } from "@/lib/lesson-files/pdf"
import { slidesPptx } from "@/lib/lesson-files/pptx"
import type { LessonFileSource } from "@/lib/lesson-files/shared"

const FILES = {
  "slides.pptx": { make: slidesPptx, type: "application/vnd.openxmlformats-officedocument.presentationml.presentation" },
  "notes.pdf": { make: notesPdf, type: "application/pdf" },
  "transcript.pdf": { make: transcriptPdf, type: "application/pdf" },
} as const

/**
 * The site's public address, printed in the files. Taken from settings, never from the
 * request: a request can claim any Host, and a shared cache would then hand that address
 * to everyone. SITE_URL wins; on Vercel the production address is known without it.
 */
function siteOrigin() {
  if (process.env.SITE_URL) return process.env.SITE_URL
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  return null
}

const made = new Map<string, Uint8Array>()

/**
 * A lesson's own files, made from the lesson as it is saved now, so they never fall out of
 * step with an edit: /api/lessons/<id>/slides.pptx, notes.pdf and transcript.pdf.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string; file: string }> }) {
  const { id, file } = await params
  const kind = FILES[file as keyof typeof FILES]
  if (!kind) return NextResponse.json({ error: "There is no such file for a lesson." }, { status: 404 })

  const lesson = await prisma.lesson.findUnique({ where: { id }, include: { course: { include: { subject: true } } } })
  // Same rule as the lesson page: drafts only for their author and admins.
  const live = lesson && lesson.published && lesson.course.published
  if (!lesson || (!live && !(await canPreviewDraft([lesson.authorId, lesson.course.authorId])))) {
    return NextResponse.json({ error: "Lesson not found." }, { status: 404 })
  }

  const { course } = lesson
  const site = siteOrigin()
  const path = `/learn/${course.subject.slug}/${course.slug}/${lesson.slug}`
  const src: LessonFileSource = {
    slug: lesson.slug,
    title: lesson.title,
    summary: lesson.summary,
    context: `${course.subject.name} · ${course.title} · ${levelInfo(course.level).long}`,
    url: new URL(path, site ?? request.nextUrl.origin).toString(),
    durationMinutes: lesson.durationMinutes,
    isVideo: !!lesson.videoUrl,
    slides: parseSlides(lesson.slides),
    transcript: parseTranscript(lesson.transcript),
    notes: lesson.notes,
    activity: parseActivity(lesson.activity),
  }

  // The same lesson, unchanged, gives the same file: keep the last few rather than draw again.
  const key = [lesson.id, file, lesson.updatedAt.getTime(), course.updatedAt.getTime(), course.subject.name, src.url].join("|")
  let bytes = made.get(key)
  if (!bytes) {
    bytes = await kind.make(src)
    made.set(key, bytes)
    if (made.size > 30) made.delete(made.keys().next().value!)
  }
  return new NextResponse(Buffer.from(bytes), {
    headers: {
      "Content-Type": kind.type,
      "Content-Disposition": `attachment; filename="${lesson.slug}-${file}"`,
      // A draft may change at any moment; a live lesson may be cached briefly, by shared
      // caches only when its printed address comes from settings rather than the request.
      "Cache-Control": !live ? "private, no-store" : site ? "public, max-age=300" : "private, max-age=300",
    },
  })
}
