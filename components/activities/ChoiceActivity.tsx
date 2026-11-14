"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ChalkCross, ChalkTick } from "@/components/chalk/marks"
import { MathText } from "@/components/chalk/MathText"
import { cn } from "@/lib/utils"
import type { ChoiceQuestion } from "@/lib/lesson-types"
import { ActivityFinish, ActivityHeader, useElapsed } from "./ActivityFrame"

export type ChoiceRound = ChoiceQuestion[]

/** Multiple choice. Also used by the arithmetic drill when answers are tapped. */
export function ChoiceActivity({
  title,
  questions,
  lessonId,
  nextHref,
  onRetry,
}: {
  title: string
  questions: ChoiceRound
  lessonId?: string
  nextHref?: string
  onRetry?: () => void
}) {
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)
  const [elapsed, setElapsed] = useElapsed(!done)
  const nextRef = useRef<HTMLButtonElement>(null)
  const promptRef = useRef<HTMLParagraphElement>(null)
  const firstRender = useRef(true)

  const q = questions[index]
  const short = q.prompt.length <= 16
  const shortOptions = q.options.every((o) => o.length <= 6)
  const answered = picked !== null
  const correct = answered && picked === q.answer

  useEffect(() => {
    if (answered) nextRef.current?.focus()
  }, [answered])

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    promptRef.current?.focus()
  }, [index])

  function choose(i: number) {
    if (answered) return
    setPicked(i)
    if (i === q.answer) setScore((s) => s + 1)
  }

  function next() {
    if (index + 1 >= questions.length) {
      setDone(true)
    } else {
      setIndex((i) => i + 1)
      setPicked(null)
    }
  }

  function retry() {
    setIndex(0)
    setPicked(null)
    setScore(0)
    setElapsed(0)
    setDone(false)
    onRetry?.()
  }

  if (done) {
    return (
      <ActivityFinish
        lessonId={lessonId}
        result={{ score, total: questions.length, timeSpent: elapsed }}
        onRetry={retry}
        nextHref={nextHref}
      />
    )
  }

  return (
    // Gaps and answer heights follow the pane, so the answered state still fits without scrolling.
    <div className="flex flex-col gap-[clamp(0.75rem,3cqh,1.5rem)]">
      <ActivityHeader title={title} position={index + 1} total={questions.length} score={score} />

      <p
        ref={promptRef}
        tabIndex={-1}
        className={cn(
          "font-display font-bold leading-tight",
          // Sized to the pane it sits in (cqh/cqw), within limits that stay readable.
          short ? "text-[clamp(2.25rem,min(10cqh,11cqw),5rem)]" : "text-[clamp(1.5rem,min(5.5cqh,4.6cqw),2.25rem)]"
        )}
      >
        <MathText text={q.prompt} />
      </p>

      <ul className={cn("grid gap-3", q.options.every((o) => o.length <= 12) ? "grid-cols-2" : "grid-cols-1")}>
        {q.options.map((option, i) => {
          const isPicked = picked === i
          const isAnswer = q.answer === i
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => choose(i)}
                aria-disabled={answered || undefined}
                className={cn(
                  "relative flex w-full items-center gap-3 rounded-md border-[3px] px-5 py-2.5 text-left font-bold transition-colors duration-[var(--dur-fast)]",
                  shortOptions
                    ? "min-h-[clamp(3.75rem,14cqh,6.5rem)] font-display text-[clamp(1.75rem,min(7cqh,7cqw),3rem)]"
                    : "min-h-14 text-lg",
                  !answered && "border-chalk-blue text-chalk-blue hover:bg-chalk-blue/10",
                  answered && isAnswer && "border-chalk-green text-chalk-green",
                  answered && isPicked && !isAnswer && "border-chalk-error text-chalk-error",
                  answered && !isPicked && !isAnswer && "border-chalk-line/60 text-chalk-dim",
                  answered && "cursor-default"
                )}
                style={answered && isPicked && !isAnswer ? { animation: "nudge 260ms var(--ease-out)" } : undefined}
              >
                <span className="flex-1"><MathText text={option} /></span>
                {answered && isAnswer && (
                  <>
                    <ChalkTick draw className="size-9 shrink-0" />
                    <span className="sr-only">(correct answer)</span>
                  </>
                )}
                {answered && isPicked && !isAnswer && (
                  <>
                    <ChalkCross draw className="size-9 shrink-0" />
                    <span className="sr-only">(your answer)</span>
                  </>
                )}
              </button>
            </li>
          )
        })}
      </ul>

      <div aria-live="polite" className="min-h-[1.5em]">
        {answered && (
          <div className="flex flex-col gap-3" style={{ animation: "chalk-in var(--dur) var(--ease-out)" }}>
            <p className="text-lg">
              <strong className={correct ? "text-chalk-green" : "text-chalk-error"}>
                {correct ? "Correct!" : `Not quite. The answer is ${q.options[q.answer]}.`}
              </strong>{" "}
              {q.explain}
            </p>
            <div>
              <Button ref={nextRef} size="lg" onClick={next}>
                {index + 1 >= questions.length ? "See my result" : "Next question"} <ArrowRight aria-hidden />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
