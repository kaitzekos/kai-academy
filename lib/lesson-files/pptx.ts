import PptxGenJS from "pptxgenjs"
import { readFile } from "fs/promises"
import { join } from "path"
import { BRAND } from "@/lib/brand"
import { formatTime } from "@/lib/lesson-format"
import { isSlideImage, type Activity } from "@/lib/lesson-types"
import { boardImage, slateImage, type BoardPicture } from "./board-image"
import { noteLines, type LessonFileSource } from "./shared"

/**
 * The lesson's slides as a PowerPoint that looks like the lesson video. Each slide is a
 * picture: the slide's own picture when it has one (a video lesson's frame from the video),
 * otherwise the board drawn in the video's style. Pictures look the same in PowerPoint,
 * Keynote and Google Slides, with or without the site's fonts.
 *
 * Under every slide, the notes say what to say; the last slide's notes hold the activity
 * with its answers. Each picture's alternative text carries the slide's words.
 */

const W = 10
const H = 5.625

/** A slide's own picture, read from the site's public folder. Missing pictures fall back to the drawn board. */
async function ownPicture(path: string | undefined) {
  if (!isSlideImage(path)) return null
  try {
    const bytes = await readFile(join(process.cwd(), "public", path))
    const type = /\.png$/i.test(path) ? "png" : /\.webp$/i.test(path) ? "webp" : "jpeg"
    return `image/${type};base64,${bytes.toString("base64")}`
  } catch {
    return null
  }
}

async function drawn(pic: BoardPicture) {
  return `image/png;base64,${(await boardImage(pic)).toString("base64")}`
}

function addPicture(pres: PptxGenJS, slate: string, data: string, altText: string, notes: string) {
  const slide = pres.addSlide()
  slide.background = { data: slate }
  slide.addImage({ data, x: 0, y: 0, w: W, h: H, altText })
  slide.addNotes(notes)
}

/** Ends a title with a full stop unless it already ends a sentence: "Same amount?" stays. */
const sentence = (t: string) => (/[.?!]$/.test(t) ? t : `${t}.`)

function activityNotes(activity: Activity | null) {
  if (!activity) return "There is no activity for this lesson yet."
  if (activity.type === "choice") {
    return [
      `Activity: ${sentence(activity.title)} Read each question to the class, let them choose, then reveal.`,
      ...activity.questions.map((q, i) => {
        const options = q.options.map((o, j) => `${String.fromCharCode(65 + j)}) ${o}`).join("   ")
        const answer = `${String.fromCharCode(65 + q.answer)}) ${q.options[q.answer]}`
        return `${i + 1}. ${q.prompt}\n   ${options}\n   Answer: ${answer}${q.explain ? `. ${q.explain}` : ""}`
      }),
    ].join("\n\n")
  }
  if (activity.type === "arithmetic") {
    const op = { "+": "adding", "-": "taking away", "×": "multiplying" }[activity.operation]
    return `Activity: ${sentence(activity.title)} ${activity.count} questions ${op} numbers up to ${activity.max}. Make up a few on the board first and solve them together.`
  }
  return [`Activity: ${sentence(activity.title)} Show the front, let the class answer, then turn the card.`, ...activity.cards.map((c, i) => `${i + 1}. ${c.front}  →  ${c.back}`)].join("\n")
}

export async function slidesPptx(src: LessonFileSource) {
  const pres = new PptxGenJS()
  pres.layout = "LAYOUT_16x9"
  pres.title = src.title
  pres.subject = src.context
  pres.author = BRAND.name
  pres.company = BRAND.name

  const notes = noteLines(src.notes)
  const total = src.slides.length + 1 + (notes.length ? 1 : 0)
  const label = `${BRAND.name} · ${src.title}`
  const page = (n: number) => `${n} of ${total}`

  const slate = `image/jpeg;base64,${(await slateImage()).toString("base64")}`
  // Draw every picture at once; they are independent.
  const pictures = await Promise.all([
    drawn({ kind: "title", context: src.context, title: src.title, summary: src.summary, label: BRAND.name, page: page(1) }),
    ...src.slides.map(
      async (s, i) =>
        (await ownPicture(s.image)) ??
        drawn({ kind: "slide", title: s.title, lines: s.body.split("\n").map((l) => l.trim()).filter(Boolean), label, page: page(i + 2) })
    ),
    notes.length ? drawn({ kind: "slide", title: "Key points", lines: notes, bullets: true, label, page: page(total) }) : null,
  ])

  addPicture(
    pres,
    slate,
    pictures[0]!,
    `${src.title}. ${src.context}.`,
    [
      `${src.title}. ${src.summary ?? ""}`.trim(),
      `About ${src.durationMinutes} minutes. The notes under each slide are what to say. The last slide has the key points, and its notes hold the activity with the answers.`,
      `Lesson online: ${src.url}`,
    ].join("\n\n")
  )

  src.slides.forEach((s, i) => {
    const said = src.transcript.filter((t) => t.slide === i)
    const when = src.isVideo && said[0]?.start !== undefined ? `In the video this part starts at ${formatTime(said[0].start)}.\n\n` : ""
    addPicture(
      pres,
      slate,
      pictures[i + 1]!,
      `${s.title}. ${s.body.replace(/\n/g, " ")}`,
      said.length ? `${when}What to say:\n\n${said.map((t) => t.text).join("\n\n")}` : "No teaching notes for this slide yet."
    )
  })

  const keyPoints = pictures[src.slides.length + 1]
  if (keyPoints) {
    addPicture(
      pres,
      slate,
      keyPoints,
      `Key points. ${notes.join(" ")}`,
      `${activityNotes(src.activity)}\n\nShared under ${BRAND.lessonLicence.name} (${BRAND.lessonLicence.url}). You may copy and adapt these slides for free, non-commercial teaching.`
    )
  }

  return (await pres.write({ outputType: "nodebuffer" })) as Buffer
}
