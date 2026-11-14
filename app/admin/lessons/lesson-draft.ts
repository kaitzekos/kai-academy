import { prisma } from "@/lib/db"
import { levelInfo } from "@/lib/levels"
import { activityToText, slidesToText, transcriptToText } from "@/lib/lesson-format"
import { parseActivity, parseSlides, parseTranscript } from "@/lib/lesson-types"
import type { LessonDraft } from "@/components/admin/LessonEditor"
import type { Lesson } from "@prisma/client"
import type { Staff } from "@/lib/authz"

/** Courses a lesson may be filed under: all of them for admins, their own for teachers. */
export async function courseOptions(staff?: Staff) {
  const courses = await prisma.course.findMany({
    where: staff && !staff.isAdmin ? { authorId: staff.id } : undefined,
    orderBy: [{ subject: { order: "asc" } }, { order: "asc" }],
    include: { subject: true },
  })
  return courses.map((c) => ({ id: c.id, label: `${c.subject.name}: ${c.title} (${levelInfo(c.level).short})` }))
}

export function toDraft(lesson: Lesson | null, courseId = ""): LessonDraft {
  const activity = lesson ? parseActivity(lesson.activity) : null
  return {
    id: lesson?.id,
    courseId: lesson?.courseId ?? courseId,
    number: lesson?.number ?? 1,
    title: lesson?.title ?? "",
    slug: lesson?.slug ?? "",
    summary: lesson?.summary ?? "",
    durationMinutes: lesson?.durationMinutes ?? 10,
    videoUrl: lesson?.videoUrl ?? "",
    captionsUrl: lesson?.captionsUrl ?? "",
    slides: lesson ? slidesToText(parseSlides(lesson.slides)) : "",
    transcript: lesson ? transcriptToText(parseTranscript(lesson.transcript)) : "",
    notes: lesson?.notes ?? "",
    published: lesson?.published ?? false,
    activityType: activity?.type ?? "choice",
    activityTitle: activity?.title ?? "Try it",
    activityText: activityToText(activity),
    arithmetic:
      activity?.type === "arithmetic"
        ? { operation: activity.operation, max: activity.max, count: activity.count, answerStyle: activity.answerStyle, timeLimit: activity.timeLimit ?? 0 }
        : { operation: "+", max: 10, count: 8, answerStyle: "choice", timeLimit: 0 },
  }
}
