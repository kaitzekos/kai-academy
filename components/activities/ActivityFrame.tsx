"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { useSession } from "next-auth/react"
import { RotateCcw, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ChalkStar } from "@/components/chalk/marks"
import type { ActivityResult } from "@/lib/lesson-types"
import { saveLocalStar } from "@/lib/local-progress"

/** Header row shared by every activity: title on the left, a score that changes in place on the right. */
export function ActivityHeader({ title, position, total, score }: { title: string; position: number; total: number; score: number }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
      <h2 className="text-2xl text-chalk-pink sm:text-3xl">{title}</h2>
      <p className="text-chalk-dim">
        <span className="sr-only">Question </span>
        <span className="tabular text-chalk">{String(position).padStart(2, " ")}</span> of{" "}
        <span className="tabular">{total}</span>
        <span aria-hidden className="mx-3 text-chalk-line">|</span>
        <span className="sr-only">Score </span>
        <ChalkStar className="mb-1 inline size-5" />
        <span className="tabular ml-1 text-chalk-yellow">{score}</span>
      </p>
    </div>
  )
}

/** The end of an activity: a chalk star is stamped, and the result is saved for signed-in learners. */
export function ActivityFinish({
  lessonId,
  result,
  onRetry,
  nextHref,
}: {
  lessonId?: string
  result: ActivityResult
  onRetry: () => void
  nextHref?: string
}) {
  const { status } = useSession()
  // "idle" while signed in means the request is still on its way.
  const [saved, setSaved] = useState<"idle" | "saved" | "error">("idle")
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  // Without an account the star is kept on this device only.
  useEffect(() => {
    if (!lessonId || status !== "unauthenticated") return
    saveLocalStar(lessonId, {
      score: result.score,
      total: result.total,
      title: document.title.split(" · ")[0],
      href: window.location.pathname,
      at: new Date().toISOString(),
    })
  }, [lessonId, status, result.score, result.total])

  useEffect(() => {
    if (!lessonId || status !== "authenticated") return
    fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lessonId, score: result.score, total: result.total, timeSpent: result.timeSpent }),
    })
      .then((r) => setSaved(r.ok ? "saved" : "error"))
      .catch(() => setSaved("error"))
    // The numbers are fixed once the activity is finished, so this runs once.
  }, [lessonId, status, result.score, result.total, result.timeSpent])

  const perfect = result.score === result.total
  return (
    <div className="flex flex-col items-start gap-5 py-4" style={{ animation: "chalk-in var(--dur) var(--ease-out)" }}>
      <ChalkStar draw className="size-24" />
      <h2 ref={headingRef} tabIndex={-1} className="text-4xl sm:text-5xl">
        {perfect ? "Every one right!" : "Lesson finished!"}
      </h2>
      <p className="text-xl">
        You got <span className="tabular font-bold text-chalk-yellow">{result.score}</span> out of{" "}
        <span className="tabular font-bold">{result.total}</span>.
      </p>
      <p role="status" className="text-chalk-dim">
        {lessonId && status === "authenticated" && saved === "idle" && "Saving your star…"}
        {lessonId && status === "authenticated" && saved === "saved" && "Your star is saved on your progress board."}
        {lessonId && status === "authenticated" && saved === "error" && "We couldn’t save this result. Check your connection and try again."}
        {lessonId && status === "unauthenticated" && (
          <>
            Your star is saved on this device. See it on <Link href="/dashboard" className="text-chalk underline">My progress</Link>.
          </>
        )}
      </p>
      <div className="flex flex-wrap gap-3">
        {nextHref && (
          <Button asChild size="lg">
            <Link href={nextHref}>
              Next lesson <ArrowRight aria-hidden />
            </Link>
          </Button>
        )}
        <Button variant={nextHref ? "outline" : "chalk"} size="lg" onClick={onRetry}>
          <RotateCcw aria-hidden /> Try again
        </Button>
      </div>
    </div>
  )
}

/** Elapsed seconds, counted only while `running`. */
export function useElapsed(running: boolean) {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [running])
  return [seconds, setSeconds] as const
}
