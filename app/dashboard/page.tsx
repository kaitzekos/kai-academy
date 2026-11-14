import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { prisma } from "@/lib/db"
import { getServerSession } from "@/lib/auth-server"
import { Button } from "@/components/ui/button"
import { ChalkStar } from "@/components/chalk/marks"
import { GuestProgress } from "@/components/progress/LocalStars"
import { chalkVar, levelInfo } from "@/lib/levels"

export const metadata: Metadata = { title: "My progress" }
export const dynamic = "force-dynamic"

function minutes(seconds: number) {
  const m = Math.round(seconds / 60)
  return m < 1 ? "under a minute" : `${m} ${m === 1 ? "minute" : "minutes"}`
}

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ applied?: string }> }) {
  const [session, { applied }] = await Promise.all([getServerSession(), searchParams])

  // No account needed: guests see the stars saved on this device.
  if (!session?.user) {
    return (
      <div className="mx-auto max-w-[90rem] px-4 pt-8 sm:px-8 lg:px-16">
        <h1 className="text-6xl sm:text-7xl">My progress</h1>
        <GuestProgress />
      </div>
    )
  }

  const progress = await prisma.lessonProgress.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
    include: { lesson: { include: { course: { include: { subject: true, _count: { select: { lessons: true } } } } } } },
  })

  const stars = progress.length
  const seconds = progress.reduce((sum, p) => sum + p.timeSpent, 0)
  const courses = new Map<string, { course: (typeof progress)[number]["lesson"]["course"]; done: number }>()
  for (const p of progress) {
    const c = p.lesson.course
    const entry = courses.get(c.id) ?? { course: c, done: 0 }
    entry.done += 1
    courses.set(c.id, entry)
  }

  return (
    <div className="mx-auto max-w-[90rem] px-4 pt-8 sm:px-8 lg:px-16">
      <h1 className="text-6xl sm:text-7xl">Hi, {session.user.name || "learner"}!</h1>
      {applied && (
        <p role="status" className="mt-6 max-w-[60ch] rounded-md border-2 border-chalk-green px-4 py-3 text-lg">
          Thank you for offering to teach. Kai reads every request and will answer yours. Until then, enjoy the lessons.
        </p>
      )}
      {session.user.role !== "Student" && (
        <p className="mt-6 text-lg">
          <Link href="/admin/lessons" className="font-bold">Go to your lessons</Link>
        </p>
      )}

      {stars === 0 ? (
        <div className="mt-10 flex max-w-2xl flex-col items-start gap-6">
          <p className="text-2xl text-chalk-dim">Your board is empty. Finish a lesson and its star appears here.</p>
          <Button asChild size="lg">
            <Link href="/learn">Choose a lesson <ArrowRight aria-hidden /></Link>
          </Button>
        </div>
      ) : (
        <>
          <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-2xl">
            <ChalkStar className="size-10" />
            <span>
              <span className="tabular font-bold text-chalk-yellow">{stars}</span> {stars === 1 ? "star" : "stars"} so far, from{" "}
              {minutes(seconds)} of practice.
            </span>
          </p>

          <section aria-labelledby="courses-title" className="mt-14">
            <h2 id="courses-title" className="text-4xl text-chalk-pink">Your courses</h2>
            <ul className="mt-4">
              {[...courses.values()].map(({ course, done }) => (
                <li key={course.id} className="border-t-2 border-dashed border-chalk-line last:border-b-2">
                  <Link
                    href={`/learn/${course.subject.slug}/${course.slug}`}
                    className="group grid min-h-20 gap-x-8 gap-y-2 py-4 no-underline sm:grid-cols-[1fr_auto] sm:items-center"
                  >
                    <span>
                      <span className="block text-2xl font-bold text-chalk group-hover:underline">{course.title}</span>
                      <span className="block" style={{ color: chalkVar(course.subject.color) }}>
                        {course.subject.name} · {levelInfo(course.level).long}
                      </span>
                    </span>
                    <span className="flex items-center gap-1" role="img" aria-label={`${done} of ${course._count.lessons} lessons finished`}>
                      {Array.from({ length: course._count.lessons }, (_, i) =>
                        i < done ? (
                          <ChalkStar key={i} className="size-8" />
                        ) : (
                          <span key={i} aria-hidden className="m-1 size-6 rounded-full border-2 border-dashed border-chalk-line" />
                        )
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="recent-title" className="mt-14">
            <h2 id="recent-title" className="text-4xl text-chalk-blue">Recently finished</h2>
            <div className="paper mt-4 overflow-x-auto px-4 py-2 sm:px-8">
              <table className="w-full min-w-[36rem] text-left text-lg">
                <thead>
                  <tr className="border-b-2 border-[#dfe3dc] text-ink-dim">
                    <th scope="col" className="py-3 pr-4 font-bold">Lesson</th>
                    <th scope="col" className="py-3 pr-4 font-bold">Best score</th>
                    <th scope="col" className="py-3 font-bold">Last played</th>
                  </tr>
                </thead>
                <tbody>
                  {progress.slice(0, 10).map((p) => (
                    <tr key={p.id} className="border-b border-[#eef0ec] last:border-0">
                      <td className="py-3 pr-4">
                        <Link href={`/learn/${p.lesson.course.subject.slug}/${p.lesson.course.slug}/${p.lesson.slug}`}>{p.lesson.title}</Link>
                      </td>
                      <td className="tabular py-3 pr-4">{p.score} / {p.total}</td>
                      <td className="py-3">
                        <time dateTime={p.updatedAt.toISOString()}>
                          {p.updatedAt.toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" })}
                        </time>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
