import { readFile } from "fs/promises"
import { join } from "path"
import type { Activity, Slide, TranscriptLine } from "@/lib/lesson-types"

/** What a lesson's downloadable files are made from. */
export type LessonFileSource = {
  slug: string
  title: string
  summary: string | null
  /** "Mathematics · Fractions · Grades 4 to 6" */
  context: string
  /** The lesson's web address, printed on every file. */
  url: string
  durationMinutes: number
  isVideo: boolean
  slides: Slide[]
  transcript: TranscriptLine[]
  notes: string
  activity: Activity | null
}

export type Piece = { kind: "text"; text: string } | { kind: "frac"; top: string; bottom: string }

/** "Add 1/2 and 1/4" → text, fraction, text, fraction. The same rule as MathText on the site. */
export function splitFractions(text: string): Piece[] {
  return text
    .split(/(\d+\/\d+)/g)
    .filter(Boolean)
    .map((part) => {
      const m = part.match(/^(\d+)\/(\d+)$/)
      return m ? { kind: "frac", top: m[1], bottom: m[2] } : { kind: "text", text: part }
    })
}

export const noteLines = (notes: string) => notes.split("\n").map((l) => l.trim()).filter(Boolean)

const FONT_DIR = join(process.cwd(), "assets", "fonts")
const cache = new Map<string, Promise<Buffer>>()
/** The site's two faces, shipped with the code (SIL Open Font License; see assets/fonts). */
export function fontBytes(name: "Andika-Regular" | "Andika-Bold" | "PlaypenSans-Regular" | "PlaypenSans-Bold") {
  if (!cache.has(name)) cache.set(name, readFile(join(FONT_DIR, `${name}.ttf`)))
  return cache.get(name)!
}

/** Colours of the board, written out because files cannot read the site's CSS. */
export const BOARD = {
  slate: "1F3D33",
  chalk: "F3F1EA",
  chalkDim: "C2D1C8",
  chalkLine: "7F9A8E",
  yellow: "F7D154",
  pink: "F4A6C0",
  blue: "93CDF2",
  wood: "7A4F2C",
  woodDark: "5E3B1F",
  woodInk: "FFF4E2",
  ink: "1C2A24",
  inkDim: "4A5A52",
} as const
