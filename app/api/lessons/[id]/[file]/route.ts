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
  const path = `/learn/${course.subject.slug}/${course.slug}/${lesson.slug}`
  const src: LessonFileSource = {
    slug: lesson.slug,
    title: lesson.title,
    summary: lesson.summary,
    context: `${course.subject.name} · ${course.title} · ${levelInfo(course.level).long}`,
    url: new URL(path, request.nextUrl.origin).toString(),
    durationMinutes: lesson.durationMinutes,
    isVideo: !!lesson.videoUrl,
    slides: parseSlides(lesson.slides),
    transcript: parseTranscript(lesson.transcript),
    notes: lesson.notes,
    activity: parseActivity(lesson.activity),
  }

  const bytes = await kind.make(src)
  return new NextResponse(Buffer.from(bytes), {
    headers: {
      "Content-Type": kind.type,
      "Content-Disposition": `attachment; filename="${lesson.slug}-${file}"`,
      // A draft may change at any moment; a live lesson may be cached briefly.
      "Cache-Control": live ? "public, max-age=300" : "private, no-store",
    },
  })
}
