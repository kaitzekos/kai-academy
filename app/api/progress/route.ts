import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "@/lib/auth-server"
import { prisma } from "@/lib/db"

const toInt = (v: unknown) => (Number.isFinite(Number(v)) ? Math.max(0, Math.round(Number(v))) : 0)

/** Save a lesson result. Keeps the learner's best score; time spent accumulates. */
export async function POST(request: NextRequest) {
  const session = await getServerSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Sign in to save your progress." }, { status: 401 })
  }

  const body = await request.json().catch(() => ({}))
  const lessonId = typeof body.lessonId === "string" ? body.lessonId : ""
  const lesson = lessonId ? await prisma.lesson.findUnique({ where: { id: lessonId }, select: { id: true } }) : null
  if (!lesson) {
    return NextResponse.json({ error: "Lesson not found." }, { status: 404 })
  }

  const total = toInt(body.total)
  const score = Math.min(toInt(body.score), total)
  const timeSpent = Math.min(toInt(body.timeSpent), 60 * 60 * 6)

  const existing = await prisma.lessonProgress.findUnique({
    where: { userId_lessonId: { userId: session.user.id, lessonId } },
  })

  const progress = await prisma.lessonProgress.upsert({
    where: { userId_lessonId: { userId: session.user.id, lessonId } },
    create: { userId: session.user.id, lessonId, completed: true, score, total, timeSpent },
    update: {
      completed: true,
      score: Math.max(existing?.score ?? 0, score),
      total,
      timeSpent: (existing?.timeSpent ?? 0) + timeSpent,
    },
  })

  return NextResponse.json(progress, { status: 201 })
}
