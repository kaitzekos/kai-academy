import { PDFDocument, rgb, type PDFFont, type PDFPage } from "pdf-lib"
import fontkit from "@pdf-lib/fontkit"
import { formatTime } from "@/lib/lesson-format"
import { BRAND } from "@/lib/brand"
import { fontBytes, noteLines, splitFractions, type LessonFileSource } from "./shared"

/**
 * The notes and the transcript as A4 handouts in ink on white, set in the site's faces.
 * Text is laid out here word by word so a fraction can be drawn stacked, as on the board.
 */

const A4 = { w: 595.28, h: 841.89 }
const M = { x: 50, top: 54, bottom: 72 }
const WIDTH = A4.w - M.x * 2
const INK = rgb(0x1c / 255, 0x2a / 255, 0x24 / 255)
const DIM = rgb(0x4a / 255, 0x5a / 255, 0x52 / 255)
const RULE = rgb(0x6f / 255, 0x82 / 255, 0x79 / 255)
const TINT = rgb(0xe9 / 255, 0xec / 255, 0xe6 / 255)

type Fonts = { body: PDFFont; bold: PDFFont; display: PDFFont }
/** One thing to place on a line: a word (with the space after it) or a stacked fraction. */
type Atom = { kind: "word"; text: string; font: PDFFont } | { kind: "frac"; top: string; bottom: string }

class Writer {
  page!: PDFPage
  y = 0
  constructor(private doc: PDFDocument, private fonts: Fonts) {
    this.newPage()
  }
  newPage() {
    this.page = this.doc.addPage([A4.w, A4.h])
    this.y = A4.h - M.top
  }
  ensure(height: number) {
    if (this.y - height < M.bottom) this.newPage()
  }
  gap(points: number) {
    this.y -= points
  }

  /** Plain lines of one font, wrapped to the width. */
  lines(text: string, font: PDFFont, size: number, color = INK, leading = 1.25) {
    const words = text.split(/\s+/).filter(Boolean)
    let line = ""
    const out: string[] = []
    for (const w of words) {
      const next = line ? `${line} ${w}` : w
      if (font.widthOfTextAtSize(next, size) > WIDTH && line) {
        out.push(line)
        line = w
      } else line = next
    }
    if (line) out.push(line)
    for (const l of out) {
      this.ensure(size * leading)
      this.y -= size * leading
      this.page.drawText(l, { x: M.x, y: this.y + size * (leading - 1) * 0.5, size, font, color })
    }
  }

  rule() {
    this.ensure(14)
    this.y -= 8
    this.page.drawLine({ start: { x: M.x, y: this.y }, end: { x: A4.w - M.x, y: this.y }, thickness: 1.2, color: RULE, dashArray: [4, 3] })
    this.y -= 6
  }

  /**
   * A paragraph of body text with stacked fractions, starting at `indent`. `lead` draws a
   * bullet in front of the first line; the text then sits a bullet's width in.
   */
  rich(text: string, size: number, indent = 0, lead?: (page: PDFPage, x: number, baseline: number) => void) {
    const { body } = this.fonts
    const atoms: Atom[] = []
    for (const piece of splitFractions(text)) {
      if (piece.kind === "frac") atoms.push({ kind: "frac", top: piece.top, bottom: piece.bottom })
      else for (const w of piece.text.split(/(?<=\s)/)) if (w) atoms.push({ kind: "word", text: w, font: body })
    }
    const small = size * 0.74
    const fracWidth = (a: Extract<Atom, { kind: "frac" }>) =>
      Math.max(body.widthOfTextAtSize(a.top, small), body.widthOfTextAtSize(a.bottom, small)) + size * 0.3
    const width = (a: Atom) => (a.kind === "word" ? a.font.widthOfTextAtSize(a.text, size) : fracWidth(a))
    const hasFrac = atoms.some((a) => a.kind === "frac")
    const lineHeight = size * (hasFrac ? 2.05 : 1.5)

    // Break into lines.
    const lines: Atom[][] = [[]]
    let used = 0
    const leadWidth = lead ? size * 1.3 : 0
    for (const a of atoms) {
      const w = width(a)
      const room = WIDTH - indent - leadWidth
      if (used + w > room && lines[lines.length - 1].length) {
        lines.push([])
        used = 0
      }
      // A word wider than a whole line still goes on its own line.
      lines[lines.length - 1].push(a)
      used += w
    }

    lines.forEach((line, i) => {
      this.ensure(lineHeight)
      this.y -= lineHeight
      const baseline = this.y + (hasFrac ? size * 0.62 : size * 0.38)
      let x = M.x + indent
      if (i === 0 && lead) lead(this.page, x, baseline)
      x += leadWidth
      for (const a of line) {
        if (a.kind === "word") {
          this.page.drawText(a.text, { x, y: baseline, size, font: a.font, color: INK })
          x += a.font.widthOfTextAtSize(a.text, size)
        } else {
          const w = fracWidth(a)
          const axis = baseline + size * 0.3
          const tw = body.widthOfTextAtSize(a.top, small)
          const bw = body.widthOfTextAtSize(a.bottom, small)
          this.page.drawText(a.top, { x: x + (w - tw) / 2, y: axis + size * 0.16, size: small, font: body, color: INK })
          this.page.drawLine({ start: { x: x + size * 0.1, y: axis }, end: { x: x + w - size * 0.1, y: axis }, thickness: size * 0.07, color: INK })
          this.page.drawText(a.bottom, { x: x + (w - bw) / 2, y: axis - size * 0.16 - small * 0.72, size: small, font: body, color: INK })
          x += w
        }
      }
    })
  }
}

async function start(src: LessonFileSource, heading: string) {
  const doc = await PDFDocument.create()
  doc.registerFontkit(fontkit)
  doc.setTitle(`${src.title}: ${heading}`)
  doc.setAuthor(BRAND.name)
  doc.setSubject(src.context)
  const fonts: Fonts = {
    body: await doc.embedFont(await fontBytes("Andika-Regular"), { subset: true }),
    bold: await doc.embedFont(await fontBytes("Andika-Bold"), { subset: true }),
    // This copy of Playpen Sans Bold is cut down to Latin with fontTools: pdf-lib cannot
    // read the full font's glyph map and drops or misspaces most letters.
    display: await doc.embedFont(await fontBytes("PlaypenSans-Bold"), { subset: true }),
  }
  const w = new Writer(doc, fonts)
  w.lines(src.context, fonts.body, 10.5, DIM)
  w.gap(2)
  w.lines(src.title, fonts.display, 22, INK, 1.2)
  w.rule()
  w.gap(4)
  w.lines(heading, fonts.display, 15, INK)
  w.gap(6)
  return { doc, w, fonts }
}

async function finish(doc: PDFDocument, fonts: Fonts, src: LessonFileSource) {
  const pages = doc.getPages()
  const size = 8.5
  // Two short lines that never wrap: where the lesson lives, then the licence.
  const fit = (text: string, room: number) => {
    let t = text
    while (t.length > 1 && fonts.body.widthOfTextAtSize(t, size) > room) t = t.slice(0, -2) + "…"
    return t
  }
  const where = `${BRAND.name} · ${src.url}`
  const licence = `Shared under ${BRAND.lessonLicence.name}: free to copy and adapt for non-commercial teaching.`
  pages.forEach((page, i) => {
    const n = `${i + 1} of ${pages.length}`
    const nWidth = fonts.body.widthOfTextAtSize(n, size)
    page.drawLine({ start: { x: M.x, y: 50 }, end: { x: A4.w - M.x, y: 50 }, thickness: 0.8, color: TINT })
    page.drawText(fit(where, WIDTH - nWidth - 16), { x: M.x, y: 36, size, font: fonts.body, color: DIM })
    page.drawText(n, { x: A4.w - M.x - nWidth, y: 36, size, font: fonts.body, color: DIM })
    page.drawText(fit(licence, WIDTH), { x: M.x, y: 24, size, font: fonts.body, color: DIM })
  })
  return doc.save()
}

export async function notesPdf(src: LessonFileSource) {
  const { doc, w, fonts } = await start(src, "Notes")
  const lines = noteLines(src.notes)
  if (!lines.length) w.lines("No notes for this lesson yet.", fonts.body, 13, DIM)
  for (const line of lines) {
    w.rich(line, 13, 0, (page, x, baseline) => {
      page.drawCircle({ x: x + 4, y: baseline + 4.2, size: 2.4, color: INK })
    })
    w.gap(3)
  }
  return finish(doc, fonts, src)
}

export async function transcriptPdf(src: LessonFileSource) {
  const { doc, w, fonts } = await start(src, "Transcript")
  if (!src.transcript.length) w.lines("No transcript for this lesson yet.", fonts.body, 13, DIM)
  for (const t of src.transcript) {
    // Each paragraph is labelled with where it belongs: a video time, or its slide.
    const label = t.start !== undefined && src.isVideo ? formatTime(t.start) : src.slides.length ? `Slide ${t.slide + 1}` : ""
    if (label) w.lines(label, fonts.bold, 10.5, DIM, 1.6)
    w.rich(t.text, 12.5)
    w.gap(8)
  }
  return finish(doc, fonts, src)
}
