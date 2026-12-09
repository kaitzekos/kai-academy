import { isSlideImage, type Activity, type Slide } from "./lesson-types"

/**
 * Plain-text formats so a teacher can author lessons without writing JSON.
 *
 * Slides: blocks separated by a line containing only ---. First line is the title.
 *     A line "Picture: /lessons/name/slides/1.png" gives the slide a picture of itself.
 * Transcript: paragraphs separated by a blank line; paragraph N goes with slide N.
 *     A paragraph may start with a video time, "[1:05] Now try…", so learners can jump there.
 * Choice questions:
 *     Q: ½ + ¼ = ?
 *     - ⅓
 *     * ¾          ← the star marks the right answer
 *     - 1
 *     > ½ is the same as 2/4.   ← optional explanation
 * Flashcards: one card per line, "front :: back".
 */

export function slidesToText(slides: Slide[]) {
  return slides.map((s) => [s.title, s.body, s.image && `Picture: ${s.image}`].filter(Boolean).join("\n")).join("\n---\n")
}

export function textToSlides(text: string): Slide[] {
  return text
    .split(/\n\s*---\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const [title, ...rest] = block.split("\n")
      const picture = rest.find((l) => /^picture:/i.test(l.trim()))
      const image = picture?.trim().replace(/^picture:\s*/i, "")
      const body = rest.filter((l) => l !== picture).join("\n").trim()
      return { title: title.trim(), body, ...(isSlideImage(image) ? { image } : {}) }
    })
}

/** 65 → "1:05" */
export function formatTime(seconds: number) {
  const s = Math.floor(seconds)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`
}

export function transcriptToText(lines: { slide: number; text: string; start?: number }[]) {
  return lines.map((l) => (l.start !== undefined ? `[${formatTime(l.start)}] ${l.text}` : l.text)).join("\n\n")
}

export function textToTranscript(text: string) {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p, slide) => {
      const line = p.replace(/\s*\n\s*/g, " ")
      const m = line.match(/^\[(\d+):([0-5]\d)\]\s*/)
      return m ? { slide, start: Number(m[1]) * 60 + Number(m[2]), text: line.slice(m[0].length) } : { slide, text: line }
    })
}

export function activityToText(activity: Activity | null): string {
  if (!activity) return ""
  if (activity.type === "choice") {
    return activity.questions
      .map((q) =>
        [
          `Q: ${q.prompt}`,
          ...q.options.map((o, i) => `${i === q.answer ? "*" : "-"} ${o}`),
          ...(q.explain ? [`> ${q.explain}`] : []),
        ].join("\n")
      )
      .join("\n\n")
  }
  if (activity.type === "flashcards") return activity.cards.map((c) => `${c.front} :: ${c.back}`).join("\n")
  return ""
}

export type ParseResult<T> = { ok: true; value: T } | { ok: false; error: string }

export function textToChoice(title: string, text: string): ParseResult<Activity> {
  const blocks = text.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean)
  const questions = []
  for (const [n, block] of blocks.entries()) {
    const lines = block.split("\n").map((l) => l.trim())
    const prompt = lines.find((l) => /^q:/i.test(l))?.replace(/^q:\s*/i, "")
    const opts = lines.filter((l) => /^[-*]\s+/.test(l))
    const explain = lines.find((l) => l.startsWith(">"))?.replace(/^>\s*/, "")
    const answer = opts.findIndex((l) => l.startsWith("*"))
    if (!prompt) return { ok: false, error: `Question ${n + 1} needs a line starting with “Q:”.` }
    if (opts.length < 2) return { ok: false, error: `Question ${n + 1} needs at least two answers, each starting with “-” or “*”.` }
    if (answer < 0) return { ok: false, error: `Question ${n + 1} needs its right answer marked with “*”.` }
    questions.push({ prompt, options: opts.map((l) => l.replace(/^[-*]\s+/, "")), answer, ...(explain ? { explain } : {}) })
  }
  if (!questions.length) return { ok: false, error: "Add at least one question." }
  return { ok: true, value: { type: "choice", title, questions } }
}

export function textToFlashcards(title: string, text: string): ParseResult<Activity> {
  const cards = []
  for (const [n, line] of text.split("\n").map((l) => l.trim()).filter(Boolean).entries()) {
    const [front, back] = line.split("::").map((s) => s?.trim())
    if (!front || !back) return { ok: false, error: `Card ${n + 1} needs a front and back separated by “::”.` }
    cards.push({ front, back })
  }
  if (!cards.length) return { ok: false, error: "Add at least one card." }
  return { ok: true, value: { type: "flashcards", title, cards } }
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
}
