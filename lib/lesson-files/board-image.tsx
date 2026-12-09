import { ImageResponse } from "next/og"
import { readFile } from "fs/promises"
import { join } from "path"
import fontkit from "@pdf-lib/fontkit"
import { BOARD, fontBytes, splitFractions } from "./shared"

/**
 * A slide drawn as a picture of the board, the way the lesson videos look: a Playpen Sans title, Andika text, fractions stacked, maths signs in
 * yellow chalk, and the wooden ledge along the bottom. A picture looks the same in every
 * app, whichever fonts the computer has.
 */

const hex = Object.fromEntries(Object.entries(BOARD).map(([k, v]) => [k, `#${v}`])) as Record<keyof typeof BOARD, string>

export const IMAGE = { w: 1920, h: 1080 }

/**
 * The slate with its eraser haze, exactly as in the videos, saved once as a picture
 * (drawing the soft gradients on every slide took over a second each). Slides lay their
 * see-through board pictures over it.
 */
let slate: Promise<Buffer> | null = null
export const slateImage = () => (slate ??= readFile(join(process.cwd(), "assets", "board", "slate.jpg")))
const S = 1.5 // the design is drawn at 1280 × 720, like the video, and scaled up
const PAD_X = 72 * S
const LEDGE = 64 * S
const BOARD_TOP = 52 * S
const BOARD_BOTTOM = 28 * S
const TEXT_W = IMAGE.w - PAD_X * 2

type Fonts = { name: string; data: Buffer; weight: 400 | 700; style: "normal" }[]
type Measure = (text: string, px: number) => number
let cache: Promise<{ fonts: Fonts; andika: Measure; playpen: Measure }> | null = null

function load() {
  cache ??= (async () => {
    const [pr, pb, ar, ab] = await Promise.all([
      fontBytes("PlaypenSans-Regular"),
      fontBytes("PlaypenSans-Bold"),
      fontBytes("Andika-Regular"),
      fontBytes("Andika-Bold"),
    ])
    const measurer = (bytes: Buffer): Measure => {
      const f = fontkit.create(bytes) as unknown as { unitsPerEm: number; layout: (t: string) => { advanceWidth: number } }
      return (text, px) => (f.layout(text).advanceWidth / f.unitsPerEm) * px
    }
    return {
      fonts: [
        { name: "Playpen Sans", data: pr, weight: 400, style: "normal" },
        { name: "Playpen Sans", data: pb, weight: 700, style: "normal" },
        { name: "Andika", data: ar, weight: 400, style: "normal" },
        { name: "Andika", data: ab, weight: 700, style: "normal" },
      ],
      andika: measurer(ar),
      playpen: measurer(pb),
    }
  })()
  return cache
}

/** Lines of the kind "1/2 = 2/4 = 3/6": only numbers, fractions and signs. Drawn large, like the video's sums. */
const isSum = (line: string) => /\d\/\d/.test(line) && /^[\d/\s=+\-−×÷≠<>().]+$/.test(line)
const SIGN = /^[=+\-−×÷≠<>]$/

function Fraction({ top, bottom, px }: { top: string; bottom: string; px: number }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", margin: `0 ${px * 0.12}px`, fontFamily: "Playpen Sans", fontWeight: 700, fontSize: px, lineHeight: 1 }}>
      <span>{top}</span>
      <div style={{ display: "flex", height: Math.max(3, px * 0.09), width: "100%", minWidth: px * 0.9, background: "currentColor", borderRadius: 99, margin: `${px * 0.1}px 0` }} />
      <span>{bottom}</span>
    </div>
  )
}

/** One line of board text: words wrap, fractions stand up, signs in sums are yellow. */
function Line({ text, px, sum }: { text: string; px: number; sum: boolean }) {
  const atoms: React.ReactNode[] = []
  splitFractions(text).forEach((p, i) => {
    if (p.kind === "frac") {
      atoms.push(<Fraction key={`f${i}`} top={p.top} bottom={p.bottom} px={sum ? px : px * 1.2} />)
      return
    }
    // Each word is its own box so lines wrap between words; the gap after it is a space's width.
    // A sign gets equal room on both sides; punctuation sits close against what it follows.
    p.text.split(/\s+/).filter(Boolean).forEach((w, j) => {
      const sign = SIGN.test(w)
      const tight = /^[.,;:!?)]/.test(w) && j === 0 && !/^\s/.test(p.text)
      const space = px * 0.27
      atoms.push(
        <span
          key={`w${i}-${j}`}
          style={{
            color: sum && sign ? hex.yellow : undefined,
            marginLeft: tight ? -px * 0.08 : sign ? space : 0,
            marginRight: space,
          }}
        >
          {w}
        </span>
      )
    })
  })
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        fontFamily: sum ? "Playpen Sans" : "Andika",
        fontWeight: sum ? 700 : 400,
        fontSize: px,
        lineHeight: 1.3,
        rowGap: px * 0.25,
      }}
    >
      {atoms}
    </div>
  )
}

/** Height a block of lines will take at a size, measured roughly with the real fonts. */
function blockHeight(lines: string[], px: number, width: number, m: { andika: Measure; playpen: Measure }, gap: number) {
  return lines.reduce((sum, line) => {
    const sum_ = isSum(line)
    const size = sum_ ? px * 1.5 : px
    const flat = splitFractions(line).map((p) => (p.kind === "frac" ? "00 " : p.text)).join("")
    const rows = Math.max(1, Math.ceil((sum_ ? m.playpen : m.andika)(flat, size) / (width * 0.94)))
    const hasFrac = splitFractions(line).some((p) => p.kind === "frac")
    return sum + rows * size * (hasFrac ? 2.75 : 1.35) + gap
  }, 0)
}

function Ledge({ label, page }: { label: string; page: string }) {
  return (
    <div
      style={{
        display: "flex",
        height: LEDGE,
        background: hex.wood,
        borderTop: `${6 * S}px solid ${hex.woodDark}`,
        color: hex.woodInk,
        alignItems: "center",
        justifyContent: "space-between",
        padding: `0 ${PAD_X}px`,
        fontFamily: "Andika",
        fontSize: 22 * S,
      }}
    >
      <span style={{ fontWeight: 700 }}>{label}</span>
      <span>{page}</span>
    </div>
  )
}

export type BoardPicture =
  | { kind: "title"; context: string; title: string; summary: string | null; label: string; page: string }
  | { kind: "slide"; title: string; lines: string[]; bullets?: boolean; label: string; page: string }

export async function boardImage(pic: BoardPicture): Promise<Buffer> {
  const m = await load()
  const room = IMAGE.h - LEDGE - BOARD_TOP - BOARD_BOTTOM

  let content: React.ReactNode
  if (pic.kind === "title") {
    content = (
      <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center", gap: 28 * S, paddingBottom: 30 * S }}>
        <span style={{ fontFamily: "Andika", fontSize: 26 * S, color: hex.chalkDim }}>{pic.context}</span>
        <span style={{ fontFamily: "Playpen Sans", fontWeight: 700, fontSize: 76 * S, lineHeight: 1.1 }}>{pic.title}</span>
        {pic.summary && (
          <div style={{ display: "flex", color: hex.chalkDim, maxWidth: TEXT_W * 0.85 }}>
            <Line text={pic.summary} px={32 * S} sum={false} />
          </div>
        )}
      </div>
    )
  } else {
    const titlePx = 58 * S
    const titleRows = Math.max(1, Math.ceil(m.playpen(pic.title, titlePx) / (TEXT_W * 0.95)))
    const titleH = titleRows * titlePx * 1.1
    const gap = (pic.bullets ? 22 : 24) * S
    const indent = pic.bullets ? 66 * S : 0
    // The video's sizes, shrunk together only when the words would run onto the ledge.
    let px = (pic.bullets ? 38 : 40) * S
    while (px > 22 * S && titleH + 28 * S + blockHeight(pic.lines, px, TEXT_W - indent, m, gap) > room) px -= 2
    content = (
      <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 28 * S }}>
        <span style={{ fontFamily: "Playpen Sans", fontWeight: 700, fontSize: titlePx, lineHeight: 1.1, flexShrink: 0 }}>{pic.title}</span>
        <div style={{ display: "flex", flexDirection: "column", gap, flexShrink: 0 }}>
          {pic.lines.map((line, i) => {
            const sum = !pic.bullets && isSum(line)
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
                {pic.bullets && (
                  <div style={{ display: "flex", flex: "none", width: 44 * S, height: 12 * S, borderRadius: 99, background: hex.blue, marginRight: 22 * S }} />
                )}
                <div style={{ display: "flex", flex: 1 }}>
                  <Line text={line} px={sum ? px * 1.5 : px} sum={sum} />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const image = new ImageResponse(
    (
      // See-through: the slate with its haze is the slide's background picture (slateImage).
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", color: hex.chalk }}>
        <div style={{ display: "flex", flex: 1, flexDirection: "column", padding: `${BOARD_TOP}px ${PAD_X}px ${BOARD_BOTTOM}px`, overflow: "hidden" }}>{content}</div>
        <Ledge label={pic.label} page={pic.page} />
      </div>
    ),
    { width: IMAGE.w, height: IMAGE.h, fonts: m.fonts }
  )
  return Buffer.from(await image.arrayBuffer())
}
