"use client"

import type { Activity } from "@/lib/lesson-types"
import { ArithmeticActivity } from "./ArithmeticActivity"
import { ChoiceActivity } from "./ChoiceActivity"
import { FlashcardsActivity } from "./FlashcardsActivity"

export function ActivityRunner({ activity, lessonId, nextHref }: { activity: Activity | null; lessonId?: string; nextHref?: string }) {
  if (!activity) {
    return <p className="text-chalk-dim">This lesson’s activity is being prepared. Check back soon.</p>
  }
  switch (activity.type) {
    case "choice":
      return <ChoiceActivity title={activity.title} questions={activity.questions} lessonId={lessonId} nextHref={nextHref} />
    case "arithmetic":
      return <ArithmeticActivity spec={activity} lessonId={lessonId} nextHref={nextHref} />
    case "flashcards":
      return <FlashcardsActivity spec={activity} lessonId={lessonId} nextHref={nextHref} />
  }
}
