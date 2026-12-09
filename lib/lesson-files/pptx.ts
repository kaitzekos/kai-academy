import PptxGenJS from "pptxgenjs"
import fontkit from "@pdf-lib/fontkit"
import JSZip from "jszip"
import { BRAND } from "@/lib/brand"
import { formatTime } from "@/lib/lesson-format"
import type { Activity } from "@/lib/lesson-types"
import { BOARD, fontBytes, noteLines, splitFractions, type LessonFileSource } from "./shared"

/**
 * The lesson's slides as an editable PowerPoint, drawn like the board: green slate, chalk
 * lettering, the wooden ledge along the bottom. Under every slide, the teaching notes say
 * what to say; the last slide's notes hold the activity with its answers.
 *
 * Text is set in Playpen Sans and Andika (free from Google Fonts; Google Slides has both).
 * A computer without them shows its own face, so nothing may depend on exact text widths:
 * every paragraph is one ordinary text box, and a fraction is a real PowerPoint equation
 * inside it, stacked whatever the face.
 */

const W = 10
const H = 5.625
const PAD = 0.56
const LEDGE = 0.5
const TEXT_W = W - PAD * 2
const DISPLAY = "Playpen Sans"
const BODY = "Andika"

type Measure = (text: string, pt: number) => number // width in inches, used only to size boxes

async function measurer(name: Parameters<typeof fontBytes>[0]): Promise<Measure> {
  const font = fontkit.create(await fontBytes(name)) as unknown as {
    unitsPerEm: number
    layout: (t: string) => { advanceWidth: number }
  }
  return (text, pt) => (font.layout(text).advanceWidth / font.unitsPerEm) * (pt / 72)
}

/** Greedy word wrap; returns the lines. */
function wrap(text: string, pt: number, width: number, measure: Measure) {
  const out: string[] = []
  let line = ""
  for (const w of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${w}` : w
    if (measure(next, pt) > width && line) {
      out.push(line)
      line = w
    } else line = next
  }
  if (line) out.push(line)
  return out
}

/** A fraction travels through PptxGenJS as a marked run, then becomes a PowerPoint equation. */
const FRAC_OPEN = ""
const FRAC_CLOSE = ""

function runs(text: string, pt: number, color: string): PptxGenJS.TextProps[] {
  return splitFractions(text).map((p) => ({
    text: p.kind === "text" ? p.text : `${FRAC_OPEN}${p.top}/${p.bottom}${FRAC_CLOSE}`,
    options: { fontFace: DISPLAY, fontSize: pt, color },
  }))
}

/** The text as measured for wrapping: a fraction counts as about two figures wide. */
const flat = (text: string) => splitFractions(text).map((p) => (p.kind === "text" ? p.text : "00")).join("")

type Ctx = { pres: PptxGenJS; display: Measure }

/** Height in inches a paragraph will take at this size, with room to spare for a wider face. */
function paragraphHeight(text: string, pt: number, width: number, ctx: Ctx) {
  const hasFrac = splitFractions(text).some((p) => p.kind === "frac")
  return wrap(flat(text), pt, width * 0.92, ctx.display).length * ((pt * (hasFrac ? 2 : 1.3)) / 72)
}

const MC = "http://schemas.openxmlformats.org/markup-compatibility/2006"
const A14 = "http://schemas.microsoft.com/office/drawing/2010/main"
const OMML = "http://schemas.openxmlformats.org/officeDocument/2006/math"
const FRAC_RUN = new RegExp(
  `<a:r><a:rPr([^>]*)>((?:(?!</a:rPr>)[\\s\\S])*)</a:rPr><a:t>${FRAC_OPEN}(\\d+)/(\\d+)${FRAC_CLOSE}</a:t></a:r>`,
  "g"
)

/**
 * Turns each marked fraction into a stacked PowerPoint equation (Cambria Math, which every
 * copy of PowerPoint has), and keeps a plain "1/2" as the fallback for apps without equations.
 */
function equationsFor(slideXml: string) {
  return slideXml.replace(/<p:sp>(?:(?!<\/p:sp>)[\s\S])*?<\/p:sp>/g, (shape) => {
    if (!shape.includes(FRAC_OPEN)) return shape
    const math = shape.replace(FRAC_RUN, (_m, attrs: string, inner: string, top: string, bottom: string) => {
      const size = Math.round(Number(attrs.match(/sz="(\d+)"/)?.[1] ?? 2400) * 1.35)
      const fill = inner.match(/<a:solidFill>[\s\S]*?<\/a:solidFill>/)?.[0] ?? ""
      const rPr = `<a:rPr lang="en-US" sz="${size}" i="0">${fill}<a:latin typeface="Cambria Math"/></a:rPr>`
      const r = (v: string) => `<m:r><m:rPr><m:sty m:val="p"/></m:rPr>${rPr}<m:t>${v}</m:t></m:r>`
      return `<a14:m><m:oMath xmlns:m="${OMML}"><m:f><m:fPr><m:ctrlPr>${rPr}</m:ctrlPr></m:fPr><m:num>${r(top)}</m:num><m:den>${r(bottom)}</m:den></m:f></m:oMath></a14:m>`
    })
    const plain = shape.replace(FRAC_RUN, (m: string, _a: string, _i: string, top: string, bottom: string) =>
      m.replace(/<a:t>[\s\S]*<\/a:t>/, `<a:t>${top}/${bottom}</a:t>`)
    )
    return `<mc:AlternateContent xmlns:mc="${MC}"><mc:Choice xmlns:a14="${A14}" Requires="a14">${math}</mc:Choice><mc:Fallback>${plain}</mc:Fallback></mc:AlternateContent>`
  })
}

async function withEquations(pptx: Buffer) {
  const zip = await JSZip.loadAsync(pptx)
  for (const name of Object.keys(zip.files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))) {
    zip.file(name, equationsFor(await zip.file(name)!.async("string")))
  }
  return zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" })
}

/** Draws a paragraph at (x, y) and returns its height. */
function drawParagraph(slide: PptxGenJS.Slide, text: string, x: number, y: number, width: number, pt: number, color: string, ctx: Ctx) {
  const h = paragraphHeight(text, pt, width, ctx)
  slide.addText(runs(text, pt, color), { x, y, w: width, h, margin: 0, valign: "top", lineSpacingMultiple: 1.05 })
  return h
}

function board(pres: PptxGenJS, label: string, page: string) {
  const slide = pres.addSlide()
  slide.background = { color: BOARD.slate }
  slide.addShape(pres.ShapeType.rect, { x: 0, y: H - LEDGE - 0.06, w: W, h: 0.06, fill: { color: BOARD.woodDark }, line: { color: BOARD.woodDark, width: 0 } })
  slide.addShape(pres.ShapeType.rect, { x: 0, y: H - LEDGE, w: W, h: LEDGE, fill: { color: BOARD.wood }, line: { color: BOARD.wood, width: 0 } })
  slide.addText(label, { x: PAD, y: H - LEDGE, w: 7, h: LEDGE, fontFace: BODY, fontSize: 12, bold: true, color: BOARD.woodInk, margin: 0, valign: "middle" })
  slide.addText(page, { x: W - PAD - 2, y: H - LEDGE, w: 2, h: LEDGE, fontFace: BODY, fontSize: 12, color: BOARD.woodInk, margin: 0, valign: "middle", align: "right" })
  return slide
}

function titleBlock(slide: PptxGenJS.Slide, title: string, ctx: Ctx, pt = 32) {
  const lines = wrap(title, pt, TEXT_W, ctx.display)
  const h = lines.length * ((pt * 1.15) / 72)
  slide.addText(title, { x: PAD, y: 0.42, w: TEXT_W, h, fontFace: DISPLAY, fontSize: pt, bold: true, color: BOARD.chalk, margin: 0, valign: "top", lineSpacingMultiple: 0.95 })
  return 0.42 + h
}

/** Body paragraphs under the title, shrunk as a group until they fit above the ledge. */
function bodyBlock(slide: PptxGenJS.Slide, paragraphs: string[], top: number, ctx: Ctx, opts: { pt?: number; bullets?: boolean } = {}) {
  const bottom = H - LEDGE - 0.3
  const indent = opts.bullets ? 0.55 : 0
  const width = TEXT_W - indent
  const gap = 0.14
  let pt = opts.pt ?? 24
  const total = (s: number) => paragraphs.reduce((sum, p) => sum + paragraphHeight(p, s, width, ctx) + gap, 0)
  while (pt > 14 && top + total(pt) > bottom) pt -= 1
  let y = top
  for (const p of paragraphs) {
    if (opts.bullets) {
      // A short stick of blue chalk, as in the video's list, centred on the first line
      // (a line holding a stacked fraction is taller, so its middle sits lower).
      const mid = splitFractions(p).some((piece) => piece.kind === "frac") ? 1.4 : 0.62
      slide.addShape(ctx.pres.ShapeType.roundRect, { x: PAD, y: y + (pt * mid) / 72 - 0.05, w: 0.36, h: 0.1, rectRadius: 0.05, fill: { color: BOARD.blue }, line: { color: BOARD.blue, width: 0 } })
    }
    y += drawParagraph(slide, p, PAD + indent, y, width, pt, BOARD.chalk, ctx) + gap
  }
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
  const ctx: Ctx = { pres, display: await measurer("PlaypenSans-Regular") }
  const notes = noteLines(src.notes)
  const total = src.slides.length + 1 + (notes.length ? 1 : 0)
  const label = `${BRAND.name} · ${src.title}`
  let n = 0
  const page = () => `${++n} of ${total}`

  // Title slide.
  const first = board(pres, BRAND.name, page())
  first.addText(src.context, { x: PAD, y: 1.0, w: TEXT_W, h: 0.4, fontFace: BODY, fontSize: 16, color: BOARD.chalkDim, margin: 0 })
  const titleBottom = (() => {
    const lines = wrap(src.title, 44, TEXT_W, ctx.display)
    const h = lines.length * ((44 * 1.12) / 72)
    first.addText(src.title, { x: PAD, y: 1.45, w: TEXT_W, h, fontFace: DISPLAY, fontSize: 44, bold: true, color: BOARD.chalk, margin: 0, valign: "top", lineSpacingMultiple: 0.95 })
    return 1.45 + h
  })()
  if (src.summary) bodyBlock(first, [src.summary], titleBottom + 0.25, ctx, { pt: 22 })
  first.addNotes(
    [
      `${src.title}. ${src.summary ?? ""}`.trim(),
      `About ${src.durationMinutes} minutes. The notes under each slide are what to say. The last slide has the key points, and its notes hold the activity with the answers.`,
      `Lesson online: ${src.url}`,
    ].join("\n\n")
  )

  // One board per slide, with what to say underneath.
  src.slides.forEach((s, i) => {
    const slide = board(pres, label, page())
    const top = titleBlock(slide, s.title, ctx)
    bodyBlock(slide, s.body.split("\n").map((l) => l.trim()).filter(Boolean), top + 0.25, ctx)
    const said = src.transcript.filter((t) => t.slide === i)
    const when = src.isVideo && said[0]?.start !== undefined ? `In the video this part starts at ${formatTime(said[0].start)}.\n\n` : ""
    slide.addNotes(said.length ? `${when}What to say:\n\n${said.map((t) => t.text).join("\n\n")}` : "No teaching notes for this slide yet.")
  })

  // Key points, with the activity for the notes.
  if (notes.length) {
    const slide = board(pres, label, page())
    const top = titleBlock(slide, "Key points", ctx)
    bodyBlock(slide, notes, top + 0.25, ctx, { pt: 22, bullets: true })
    slide.addNotes(`${activityNotes(src.activity)}\n\nShared under ${BRAND.lessonLicence.name} (${BRAND.lessonLicence.url}). You may copy and adapt these slides for free, non-commercial teaching.`)
  }

  return withEquations((await pres.write({ outputType: "nodebuffer" })) as Buffer)
}
