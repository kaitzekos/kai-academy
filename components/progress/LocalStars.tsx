"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ChalkStar } from "@/components/chalk/marks"
import { useLocalStars } from "@/lib/local-progress"

/** The star at the end of a lesson row: the account's result if there is one, else this device's. */
export function LessonStar({ lessonId, saved }: { lessonId: string; saved: { score: number; total: number } | null }) {
  const local = useLocalStars()[lessonId]
  const result = saved ?? local
  if (!result) return <span aria-hidden className="size-9 rounded-full border-2 border-dashed border-chalk-line" />
  return (
    <span className="flex items-center gap-2 text-chalk-yellow">
      <ChalkStar className="size-9" />
      <span className="sr-only">Finished, </span>
      <span className="tabular">{result.score}/{result.total}</span>
    </span>
  )
}

/** "My progress" for learners without an account. */
export function GuestProgress() {
  const stars = Object.entries(useLocalStars()).sort((a, b) => b[1].at.localeCompare(a[1].at))

  if (stars.length === 0) {
    return (
      <div className="mt-10 flex max-w-2xl flex-col items-start gap-6">
        <p className="text-2xl text-chalk-dim">Your board is empty. Finish a lesson and its star appears here.</p>
        <Button asChild size="lg">
          <Link href="/learn">Choose a lesson <ArrowRight aria-hidden /></Link>
        </Button>
      </div>
    )
  }

  return (
    <>
      <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-2xl">
        <ChalkStar className="size-10" />
        <span>
          <span className="tabular font-bold text-chalk-yellow">{stars.length}</span> {stars.length === 1 ? "star" : "stars"} saved on this device.
        </span>
      </p>
      <ul className="mt-8 max-w-3xl">
        {stars.map(([id, s]) => (
          <li key={id} className="border-t-2 border-dashed border-chalk-line last:border-b-2">
            <Link href={s.href} className="group flex min-h-16 flex-wrap items-center justify-between gap-x-6 py-3 no-underline">
              <span className="text-xl font-bold text-chalk group-hover:underline">{s.title}</span>
              <span className="tabular text-chalk-yellow">{s.score}/{s.total}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-8 max-w-[60ch] text-lg text-chalk-dim">
        These stars live only in this browser. If you are 13 or older, a free{" "}
        <Link href="/register" className="text-chalk">account</Link> keeps new stars on every device.
      </p>
    </>
  )
}
