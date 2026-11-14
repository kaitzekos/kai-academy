"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { Prisma } from "@prisma/client"
import { prisma } from "@/lib/db"
import { getStaff, type Staff } from "@/lib/authz"
import { isLevel, SUBJECT_COLORS } from "@/lib/levels"
import { slugify, textToChoice, textToFlashcards, textToSlides, textToTranscript } from "@/lib/lesson-format"
import type { Activity } from "@/lib/lesson-types"

/**
 * Who may do what:
 * - Admins manage everything and are the only ones who publish.
 * - Teachers (Instructor role) create courses and lessons, edit only their own,
 *   and everything they save is a draft until an admin publishes it.
 */

export type FormState = { error?: string; ok?: string } | undefined

async function requireStaff(): Promise<Staff> {
  const staff = await getStaff()
  if (!staff) throw new Error("Only teachers and admins can do this.")
  return staff
}

async function requireAdmin(): Promise<Staff> {
  const staff = await requireStaff()
  if (!staff.isAdmin) throw new Error("Only admins can do this.")
  return staff
}

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim()
const int = (fd: FormData, key: string, fallback: number) => {
  const n = Number(fd.get(key))
  return Number.isFinite(n) && n > 0 ? Math.round(n) : fallback
}

function uniqueError(e: unknown, what: string): FormState {
  if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
    return { error: `That ${what} is already taken. Choose a different one.` }
  }
  throw e
}

export async function createSubject(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin()
  const name = str(fd, "name")
  if (!name) return { error: "Give the subject a name." }
  const color = SUBJECT_COLORS.includes(str(fd, "color") as never) ? str(fd, "color") : "blue"
  try {
    const count = await prisma.subject.count()
    await prisma.subject.create({ data: { name, slug: slugify(name), description: str(fd, "description") || null, color, order: count + 1 } })
  } catch (e) {
    return uniqueError(e, "subject name")
  }
  revalidatePath("/", "layout")
  return { ok: `Added ${name}.` }
}

export async function deleteSubject(fd: FormData) {
  await requireAdmin()
  await prisma.subject.delete({ where: { id: str(fd, "id") } })
  revalidatePath("/", "layout")
}

export async function createCourse(_: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireStaff()
  const title = str(fd, "title")
  const subjectId = str(fd, "subjectId")
  const level = str(fd, "level")
  if (!title) return { error: "Give the course a title." }
  if (!subjectId) return { error: "Choose a subject." }
  if (!isLevel(level)) return { error: "Choose a level." }
  try {
    const count = await prisma.course.count({ where: { subjectId } })
    await prisma.course.create({
      data: {
        title,
        slug: slugify(title),
        summary: str(fd, "summary") || null,
        level,
        subjectId,
        order: count,
        authorId: staff.id,
        published: staff.isAdmin,
      },
    })
  } catch (e) {
    return uniqueError(e, "course title")
  }
  revalidatePath("/", "layout")
  return { ok: staff.isAdmin ? `Added ${title}.` : `Added ${title} as a draft. It goes live after Kai reviews it.` }
}

export async function setCoursePublished(fd: FormData) {
  await requireAdmin()
  await prisma.course.update({ where: { id: str(fd, "id") }, data: { published: fd.get("published") === "true" } })
  revalidatePath("/", "layout")
}

export async function deleteCourse(fd: FormData) {
  const staff = await requireStaff()
  const course = await prisma.course.findUnique({ where: { id: str(fd, "id") }, include: { _count: { select: { lessons: true } } } })
  if (!course || course._count.lessons > 0) return
  if (!staff.isAdmin && course.authorId !== staff.id) return
  await prisma.course.delete({ where: { id: course.id } })
  revalidatePath("/", "layout")
}

function buildActivity(fd: FormData): { ok: true; value: Activity } | { ok: false; error: string } {
  const type = str(fd, "activityType")
  const title = str(fd, "activityTitle") || "Try it"
  if (type === "choice") return textToChoice(title, str(fd, "activityText"))
  if (type === "flashcards") return textToFlashcards(title, str(fd, "activityText"))
  if (type === "arithmetic") {
    const operation = ["+", "-", "×"].includes(str(fd, "operation")) ? (str(fd, "operation") as "+" | "-" | "×") : "+"
    const timeLimit = int(fd, "timeLimit", 0)
    return {
      ok: true,
      value: {
        type: "arithmetic",
        title,
        operation,
        max: Math.min(1000, int(fd, "max", 10)),
        count: Math.min(30, int(fd, "count", 8)),
        answerStyle: str(fd, "answerStyle") === "type" ? "type" : "choice",
        ...(timeLimit ? { timeLimit } : {}),
      },
    }
  }
  return { ok: false, error: "Choose an activity type." }
}

export async function saveLesson(_: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireStaff()
  const id = str(fd, "id")
  const courseId = str(fd, "courseId")
  const title = str(fd, "title")
  if (!courseId) return { error: "Choose the course this lesson belongs to." }
  if (!title) return { error: "Give the lesson a title." }

  if (!staff.isAdmin) {
    const course = await prisma.course.findUnique({ where: { id: courseId }, select: { authorId: true } })
    if (course?.authorId !== staff.id) return { error: "You can add lessons only to courses you created." }
    if (id) {
      const existing = await prisma.lesson.findUnique({ where: { id }, select: { authorId: true } })
      if (existing?.authorId !== staff.id) return { error: "You can edit only your own lessons." }
    }
  }

  const activity = buildActivity(fd)
  if (!activity.ok) return { error: activity.error }

  const data = {
    courseId,
    title,
    slug: slugify(str(fd, "slug") || title),
    number: int(fd, "number", 1),
    summary: str(fd, "summary") || null,
    durationMinutes: int(fd, "durationMinutes", 10),
    videoUrl: str(fd, "videoUrl") || null,
    captionsUrl: str(fd, "captionsUrl") || null,
    slides: textToSlides(str(fd, "slides")),
    transcript: textToTranscript(str(fd, "transcript")),
    notes: str(fd, "notes"),
    activity: activity.value as Prisma.InputJsonValue,
    // A teacher's save always returns the lesson to draft, so every change is reviewed.
    published: staff.isAdmin ? fd.get("published") === "on" : false,
  }

  let savedId = id
  try {
    savedId = id
      ? (await prisma.lesson.update({ where: { id }, data })).id
      : (await prisma.lesson.create({ data: { ...data, authorId: staff.id } })).id
  } catch (e) {
    return uniqueError(e, "lesson number or web address")
  }
  revalidatePath("/", "layout")
  if (!id) redirect(`/admin/lessons/${savedId}?saved=1`)
  return { ok: staff.isAdmin ? "Lesson saved." : "Saved as a draft. It goes live after Kai reviews it." }
}

export async function deleteLesson(fd: FormData) {
  const staff = await requireStaff()
  const lesson = await prisma.lesson.findUnique({ where: { id: str(fd, "id") }, select: { id: true, authorId: true, published: true } })
  if (!lesson) return
  if (!staff.isAdmin && (lesson.authorId !== staff.id || lesson.published)) return
  await prisma.lesson.delete({ where: { id: lesson.id } })
  revalidatePath("/", "layout")
  redirect("/admin/lessons")
}

export async function setUserRole(fd: FormData) {
  const staff = await requireAdmin()
  const id = str(fd, "id")
  const role = str(fd, "role")
  if (!["Student", "Instructor", "Admin"].includes(role)) return
  if (id === staff.id && role !== "Admin") return // never lock yourself out
  await prisma.user.update({
    where: { id },
    // Answering a request to teach, either way, clears it from the waiting list.
    data: { role: role as "Student" | "Instructor" | "Admin", wantsToTeach: false },
  })
  revalidatePath("/admin/users")
}
