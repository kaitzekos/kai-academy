"use client"

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"
import { ArrowRight, Pause, Play, Timer, TimerOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ChalkCross, ChalkTick } from "@/components/chalk/marks"
import type { ArithmeticActivity as ArithmeticSpec, ChoiceQuestion } from "@/lib/lesson-types"
import { ActivityFinish, ActivityHeader, useElapsed } from "./ActivityFrame"
import { ChoiceActivity } from "./ChoiceActivity"

const CLIENT_SEED = typeof window === "undefined" ? 1 : (Date.now() % 100000) + 2
const noopSubscribe = () => () => {}

/** Small seeded generator so the server and the first client render agree. */
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 2 ** 32
  }
}

type Problem = { a: number; b: number; answer: number; text: string; spoken: string }

const SPOKEN = { "+": "plus", "-": "minus", "×": "times" } as const

function makeProblems(spec: ArithmeticSpec, seed: number): Problem[] {
  const r = rng(seed)
  const int = (lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1))
  return Array.from({ length: spec.count }, () => {
    let a = int(spec.operation === "×" ? 1 : 0, spec.max)
    let b = int(spec.operation === "×" ? 1 : 0, spec.max)
    if (spec.operation === "-" && b > a) [a, b] = [b, a]
    const answer = spec.operation === "+" ? a + b : spec.operation === "-" ? a - b : a * b
    const symbol = spec.operation === "-" ? "−" : spec.operation
    return { a, b, answer, text: `${a} ${symbol} ${b} = ?`, spoken: `${a} ${SPOKEN[spec.operation]} ${b}` }
  })
}

/**
 * Fisher–Yates shuffle driven by the seeded generator. Never shuffle with
 * `sort(() => random - 0.5)`: engines order such a sort differently, so the server
 * and the browser would disagree and the page would fail to hydrate.
 */
function shuffle<T>(items: T[], r: () => number): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Three believable wrong answers: near misses, plus "off by ten" once the numbers are big enough. */
function distractors(answer: number, r: () => number): string[] {
  const near = [1, -1, 2, -2, 3, -3]
  const offsets = shuffle(answer >= 20 ? [...near, 10, -10] : near, r)
  const set = new Set<number>([answer])
  for (const o of [...offsets, 4, 5, 6]) {
    if (set.size === 4) break
    if (answer + o >= 0) set.add(answer + o)
  }
  return shuffle([...set], r).map(String)
}

/**
 * An optional countdown. It never starts by itself, never ends the activity,
 * and can be paused or put away at any time (WCAG 2.2.1, and kinder to anxious learners).
 */
function ClockControls({ limit }: { limit: number }) {
  const [left, setLeft] = useState<number | null>(null)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (left === null || paused || left <= 0) return
    const id = setTimeout(() => setLeft((s) => (s === null ? s : s - 1)), 1000)
    return () => clearTimeout(id)
  }, [left, paused])

  if (left === null) {
    return (
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-chalk-dim">
        No clock is running. Take all the time you need.
        <Button variant="ghost" size="sm" onClick={() => setLeft(limit)}>
          <Timer aria-hidden /> Race a {limit}-second clock
        </Button>
      </p>
    )
  }
  const mm = Math.floor(left / 60)
  const ss = String(left % 60).padStart(2, "0")
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="text-lg">
        <span className="tabular text-2xl text-chalk-yellow" aria-hidden>
          {mm}:{ss}
        </span>
        <span className="sr-only">Time left: {left > 0 ? `${mm} minutes ${Number(ss)} seconds` : "none"}</span>
        {left <= 0 && <span className="ml-3 font-bold">Time! Keep going if you like.</span>}
      </p>
      <Button variant="ghost" size="sm" onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
        {paused ? <Play aria-hidden /> : <Pause aria-hidden />} {paused ? "Resume clock" : "Pause clock"}
      </Button>
      <Button variant="ghost" size="sm" onClick={() => { setLeft(null); setPaused(false) }}>
        <TimerOff aria-hidden /> Put the clock away
      </Button>
    </div>
  )
}

function TypedDrill({ spec, problems, lessonId, nextHref, onRetry }: { spec: ArithmeticSpec; problems: Problem[]; lessonId?: string; nextHref?: string; onRetry: () => void }) {
  const [index, setIndex] = useState(0)
  const [value, setValue] = useState("")
  const [checked, setChecked] = useState<null | boolean>(null)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)
  const [elapsed, setElapsed] = useElapsed(!done)
  const inputRef = useRef<HTMLInputElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  const p = problems[index]

  useEffect(() => {
    if (checked === null) inputRef.current?.focus({ preventScroll: true })
    else nextRef.current?.focus()
  }, [checked, index])

  if (done) {
    return (
      <ActivityFinish
        lessonId={lessonId}
        result={{ score, total: problems.length, timeSpent: elapsed }}
        onRetry={() => {
          setIndex(0); setValue(""); setChecked(null); setScore(0); setElapsed(0); setDone(false); onRetry()
        }}
        nextHref={nextHref}
      />
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <ActivityHeader title={spec.title} position={index + 1} total={problems.length} score={score} />
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (checked !== null || value.trim() === "") return
          const ok = Number(value) === p.answer
          setChecked(ok)
          if (ok) setScore((s) => s + 1)
        }}
        className="flex flex-col gap-4"
      >
        <label htmlFor="typed-answer" className="font-display text-5xl font-bold sm:text-6xl">
          <span aria-hidden>{p.text}</span>
          <span className="sr-only">What is {p.spoken}?</span>
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <Input
            id="typed-answer"
            ref={inputRef}
            inputMode="numeric"
            pattern="-?[0-9]*"
            autoComplete="off"
            value={value}
            onChange={(e) => setValue(e.target.value.replace(/[^0-9-]/g, ""))}
            readOnly={checked !== null}
            className="tabular w-40 text-3xl"
            aria-describedby="typed-feedback"
          />
          {checked === null && <Button type="submit" size="lg">Check</Button>}
          {checked === true && <ChalkTick draw className="size-12" />}
          {checked === false && <ChalkCross draw className="size-12" />}
        </div>
      </form>
      <div id="typed-feedback" aria-live="polite" className="min-h-[1.5em]">
        {checked !== null && (
          <div className="flex flex-col gap-4">
            <p className="text-lg font-bold">
              {checked ? (
                <span className="text-chalk-green">Correct!</span>
              ) : (
                <span className="text-chalk-error">Not quite. {p.spoken} is {p.answer}.</span>
              )}
            </p>
            <div>
              <Button
                ref={nextRef}
                size="lg"
                onClick={() => {
                  if (index + 1 >= problems.length) setDone(true)
                  else { setIndex((i) => i + 1); setValue(""); setChecked(null) }
                }}
              >
                {index + 1 >= problems.length ? "See my result" : "Next one"} <ArrowRight aria-hidden />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export function ArithmeticActivity({ spec, lessonId, nextHref }: { spec: ArithmeticSpec; lessonId?: string; nextHref?: string }) {
  // The server renders seed 1; after hydration each visit gets its own problems.
  const base = useSyncExternalStore(noopSubscribe, () => CLIENT_SEED, () => 1)
  const [attempt, setAttempt] = useState(0)
  const seed = base + attempt * 7919
  const problems = useMemo(() => makeProblems(spec, seed), [spec, seed])
  const choiceRound: ChoiceQuestion[] = useMemo(() => {
    const r = rng(seed + 7)
    return problems.map((p) => {
      const options = distractors(p.answer, r)
      return { prompt: p.text, options, answer: options.indexOf(String(p.answer)) }
    })
  }, [problems, seed])
  const retry = () => setAttempt((a) => a + 1)

  return (
    <div className="flex flex-col gap-5">
      {spec.timeLimit ? <ClockControls key={seed} limit={spec.timeLimit} /> : null}
      {spec.answerStyle === "type" ? (
        <TypedDrill key={seed} spec={spec} problems={problems} lessonId={lessonId} nextHref={nextHref} onRetry={retry} />
      ) : (
        <ChoiceActivity key={seed} title={spec.title} questions={choiceRound} lessonId={lessonId} nextHref={nextHref} onRetry={retry} />
      )}
    </div>
  )
}
