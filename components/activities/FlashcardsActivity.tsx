"use client"

import { useEffect, useRef, useState } from "react"
import { Check, Eye, RotateCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { FlashcardsActivity as FlashcardsSpec } from "@/lib/lesson-types"
import { ActivityFinish, ActivityHeader, useElapsed } from "./ActivityFrame"

/** Read the front, think, reveal the back, then say honestly whether you knew it. */
export function FlashcardsActivity({ spec, lessonId, nextHref }: { spec: FlashcardsSpec; lessonId?: string; nextHref?: string }) {
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [known, setKnown] = useState(0)
  const [done, setDone] = useState(false)
  const [elapsed, setElapsed] = useElapsed(!done)
  const backRef = useRef<HTMLDivElement>(null)
  const frontRef = useRef<HTMLDivElement>(null)
  const started = useRef(false)
  const card = spec.cards[index]

  useEffect(() => {
    if (flipped) backRef.current?.focus()
  }, [flipped])

  useEffect(() => {
    if (!started.current) { started.current = true; return }
    frontRef.current?.focus()
  }, [index])

  function rate(knewIt: boolean) {
    if (knewIt) setKnown((k) => k + 1)
    if (index + 1 >= spec.cards.length) setDone(true)
    else { setIndex((i) => i + 1); setFlipped(false) }
  }

  if (done) {
    return (
      <ActivityFinish
        lessonId={lessonId}
        result={{ score: known, total: spec.cards.length, timeSpent: elapsed }}
        onRetry={() => { setIndex(0); setFlipped(false); setKnown(0); setElapsed(0); setDone(false) }}
        nextHref={nextHref}
      />
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <ActivityHeader title={spec.title} position={index + 1} total={spec.cards.length} score={known} />

      {/* One face at a time: no 3D flip, so nothing hidden sits behind the text. */}
      {!flipped ? (
        <div ref={frontRef} tabIndex={-1} key={`front-${index}`} className="board-frame flex min-h-48 flex-col justify-center gap-3 p-6" style={{ animation: "chalk-in var(--dur) var(--ease-out)" }}>
          <p className="text-chalk-dim">Question</p>
          <p className="font-display text-2xl font-bold leading-snug xl:text-3xl">{card.front}</p>
        </div>
      ) : (
        <div ref={backRef} tabIndex={-1} key={`back-${index}`} className="paper flex min-h-48 flex-col justify-center gap-3 p-6" style={{ animation: "chalk-in var(--dur) var(--ease-out)" }}>
          <p className="text-ink-dim">Answer to: {card.front}</p>
          <p className="text-xl leading-relaxed">{card.back}</p>
        </div>
      )}

      {!flipped ? (
        <div>
          <Button size="lg" onClick={() => setFlipped(true)}>
            <Eye aria-hidden /> Show the answer
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="font-bold">Did you know it?</p>
          <div className="flex flex-wrap gap-3">
            <Button size="lg" onClick={() => rate(true)}>
              <Check aria-hidden /> I knew it
            </Button>
            <Button size="lg" variant="outline" onClick={() => rate(false)}>
              <RotateCw aria-hidden /> Still learning
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
