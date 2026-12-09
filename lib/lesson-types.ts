/** Shapes stored in the Lesson JSON columns. Parsed defensively because admins edit them. */

/** `image`: a picture of the slide stored on this site (for a video lesson, its frame from the video). */
export type Slide = { title: string; body: string; image?: string }

/** Only pictures served from this site's own folders: "/lessons/name/slides/1.png". */
export const isSlideImage = (v: unknown): v is string =>
  typeof v === "string" && /^\/(?!.*\.\.)[\w\-./]+\.(png|jpe?g|webp)$/i.test(v)

/** `start` (seconds) ties a line to a moment in the lecture video, so it can be jumped to. */
export type TranscriptLine = { slide: number; text: string; start?: number }

export type ChoiceQuestion = {
  prompt: string
  options: string[]
  /** Index into options. */
  answer: number
  /** Shown after answering, right or wrong. */
  explain?: string
}

export type ChoiceActivity = {
  type: "choice"
  title: string
  questions: ChoiceQuestion[]
}

export type ArithmeticActivity = {
  type: "arithmetic"
  title: string
  operation: "+" | "-" | "×"
  /** Largest operand. */
  max: number
  count: number
  /** "choice" shows four answers to tap; "type" asks for typed input. */
  answerStyle: "choice" | "type"
  /** Optional seconds. Learners can always turn it off (WCAG 2.2.1). */
  timeLimit?: number
}

export type FlashcardsActivity = {
  type: "flashcards"
  title: string
  cards: { front: string; back: string }[]
}

export type Activity = ChoiceActivity | ArithmeticActivity | FlashcardsActivity

export type ActivityResult = { score: number; total: number; timeSpent: number }

const asArray = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])
const asString = (v: unknown, fallback = "") => (typeof v === "string" ? v : fallback)

export function parseSlides(v: unknown): Slide[] {
  return asArray(v).map((s) => {
    const o = (s ?? {}) as Record<string, unknown>
    return { title: asString(o.title), body: asString(o.body), ...(isSlideImage(o.image) ? { image: o.image } : {}) }
  })
}

export function parseTranscript(v: unknown): TranscriptLine[] {
  return asArray(v).map((t) => {
    const o = (t ?? {}) as Record<string, unknown>
    const start = typeof o.start === "number" && o.start >= 0 ? o.start : undefined
    return { slide: typeof o.slide === "number" ? o.slide : 0, text: asString(o.text), ...(start !== undefined && { start }) }
  })
}

export function parseActivity(v: unknown): Activity | null {
  const o = (v ?? {}) as Record<string, unknown>
  const title = asString(o.title, "Try it")
  if (o.type === "choice") {
    const questions = asArray(o.questions)
      .map((q) => q as ChoiceQuestion)
      .filter((q) => q && typeof q.prompt === "string" && Array.isArray(q.options) && q.options.length >= 2)
    return questions.length ? { type: "choice", title, questions } : null
  }
  if (o.type === "arithmetic") {
    const op = o.operation === "-" || o.operation === "×" ? o.operation : "+"
    return {
      type: "arithmetic",
      title,
      operation: op,
      max: Math.max(2, Number(o.max) || 10),
      count: Math.min(30, Math.max(1, Number(o.count) || 8)),
      answerStyle: o.answerStyle === "type" ? "type" : "choice",
      timeLimit: Number(o.timeLimit) > 0 ? Number(o.timeLimit) : undefined,
    }
  }
  if (o.type === "flashcards") {
    const cards = asArray(o.cards)
      .map((c) => c as { front: string; back: string })
      .filter((c) => c && typeof c.front === "string" && typeof c.back === "string")
    return cards.length ? { type: "flashcards", title, cards } : null
  }
  return null
}
