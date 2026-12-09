"use client"

import { useRef, useState, useSyncExternalStore, type RefObject } from "react"
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Download, FileText, Presentation, Printer, Puzzle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ActivityRunner } from "@/components/activities/ActivityRunner"
import { MathText } from "@/components/chalk/MathText"
import { formatTime } from "@/lib/lesson-format"
import type { Activity, Slide, TranscriptLine } from "@/lib/lesson-types"
import { cn } from "@/lib/utils"

type Resource = { id: string; title: string; type: string; hasFile: boolean }
type View = "lecture" | "activity" | "materials"
type Material = "transcript" | "notes" | "slides" | "resources"

const VIEWS = [
  { id: "lecture", label: "Lecture", Icon: Presentation },
  { id: "activity", label: "Activity", Icon: Puzzle },
  { id: "materials", label: "Materials", Icon: FileText },
] as const satisfies readonly { id: View; label: string; Icon: unknown }[]
const MATERIALS: { id: Material; label: string }[] = [
  { id: "transcript", label: "Transcript" },
  { id: "notes", label: "Notes" },
  { id: "slides", label: "Slides" },
  { id: "resources", label: "Resources" },
]

/** From 1024px lecture and activity sit side by side; below that one part shows at a time. */
const WIDE = "(min-width: 64rem)"
function useWide() {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(WIDE)
      mq.addEventListener("change", onChange)
      return () => mq.removeEventListener("change", onChange)
    },
    () => window.matchMedia(WIDE).matches,
    () => true
  )
}

function youtubeId(url: string) {
  const m = url.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/)
  return m?.[1] ?? null
}

function Lecture({
  title,
  videoUrl,
  captionsUrl,
  videoRef,
  onTime,
  slides,
  transcript,
  slide,
  setSlide,
  onDone,
  transcriptOpen,
  nowSaying,
}: {
  title: string
  videoUrl: string | null
  captionsUrl: string | null
  videoRef: RefObject<HTMLVideoElement | null>
  onTime: (seconds: number) => void
  slides: Slide[]
  transcript: TranscriptLine[]
  slide: number
  setSlide: (n: number) => void
  /** Small screens only: after the talk, go to the activity. */
  onDone: () => void
  transcriptOpen: boolean
  /** A recorded lecture's transcript paragraph for the current moment. */
  nowSaying?: string
}) {
  if (videoUrl) {
    const yt = youtubeId(videoUrl)
    return (
      <div className="flex min-h-full flex-col gap-4">
        <h2 className="text-2xl text-chalk-pink">Video lesson</h2>
        {/* The frame never grows taller than its pane, so the controls stay on screen. */}
        <div className="board-frame w-full max-w-[calc((100cqh-8rem)*16/9)] min-w-[min(100%,18rem)] overflow-hidden">
          {yt ? (
            <iframe
              className="aspect-video w-full"
              src={`https://www.youtube-nocookie.com/embed/${yt}?cc_load_policy=1&rel=0`}
              title={`Lecture video: ${title}`}
              allow="encrypted-media; picture-in-picture; fullscreen"
              loading="lazy"
            />
          ) : (
            <video
              ref={videoRef}
              className="aspect-video w-full bg-slate-deep"
              controls
              playsInline
              preload="metadata"
              aria-label={`Lecture video: ${title}`}
              onTimeUpdate={(e) => onTime(e.currentTarget.currentTime)}
              onSeeked={(e) => onTime(e.currentTarget.currentTime)}
            >
              {/* #t shows the first frame on phones that draw nothing until play. */}
              <source src={`${videoUrl}#t=0.001`} />
              {captionsUrl && <track kind="captions" src={captionsUrl} srcLang="en" label="English" default />}
              Your browser cannot play this video. The full transcript is in Materials.
            </video>
          )}
        </div>
        <Button className="self-start lg:hidden" onClick={onDone}>
          Do the activity <ChevronRight aria-hidden />
        </Button>
        {/* Small screens show the words of the moment under the video; wide screens highlight them in the open transcript. */}
        {nowSaying && (
          <p className={cn("border-t-2 border-dashed border-chalk-line pt-3 text-lg leading-relaxed text-chalk-dim", transcriptOpen && "lg:hidden")}>
            {nowSaying}
          </p>
        )}
      </div>
    )
  }

  if (!slides.length) {
    return <p className="board-frame p-6 text-chalk-dim">The lecture for this lesson is coming soon. The notes in Materials cover it.</p>
  }

  const current = slides[slide]
  const said = transcript.filter((t) => t.slide === slide)
  return (
    <div className="flex min-h-full flex-col gap-4">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-2xl text-chalk-pink">Chalk talk</h2>
        <p className="text-chalk-dim">
          Slide <span className="tabular text-chalk">{slide + 1}</span> of <span className="tabular">{slides.length}</span>
        </p>
      </div>
      <p className="sr-only" aria-live="polite">
        Slide {slide + 1} of {slides.length}
      </p>

      <div className="flex flex-1 flex-col gap-3" key={slide} style={{ animation: "chalk-in var(--dur) var(--ease-out)" }}>
        {/* Sized to the lecture pane, so the board is filled whether the materials are open or closed. */}
        <h3 className="text-[clamp(2rem,min(12cqh,7.5cqw),4.5rem)]"><MathText text={current.title} /></h3>
        <p className="whitespace-pre-line font-display text-[clamp(1.375rem,min(7.5cqh,5cqw),2.5rem)] leading-snug">
          <MathText text={current.body} />
        </p>
        {said.length > 0 && (
          <blockquote
            className={cn(
              "mt-auto border-t-2 border-dashed border-chalk-line pt-3 text-[clamp(1rem,min(3cqh,2.6cqw),1.25rem)] text-chalk-dim",
              // On wide screens the open transcript already shows these words just below.
              transcriptOpen && "lg:hidden"
            )}
          >
            <span className="font-bold text-chalk">Kai: </span>
            {said.map((t) => t.text).join(" ")}
          </blockquote>
        )}
      </div>

      <div className="flex gap-3">
        <Button variant="outline" onClick={() => setSlide(slide - 1)} disabled={slide === 0}>
          <ChevronLeft aria-hidden /> Back
        </Button>
        {slide === slides.length - 1 ? (
          // The talk is over: on small screens the activity is one tap away; on wide screens it is already beside it.
          <Button className="lg:hidden" onClick={onDone}>
            Do the activity <ChevronRight aria-hidden />
          </Button>
        ) : (
          <Button onClick={() => setSlide(slide + 1)}>
            Next slide <ChevronRight aria-hidden />
          </Button>
        )}
      </div>
    </div>
  )
}

export function LessonPlayer({
  lesson,
  resources,
  nextHref,
}: {
  lesson: {
    id: string
    title: string
    videoUrl: string | null
    captionsUrl: string | null
    slides: Slide[]
    transcript: TranscriptLine[]
    notes: string
    activity: Activity | null
  }
  resources: Resource[]
  nextHref?: string
}) {
  const wide = useWide()
  const [slide, setSlideRaw] = useState(0)
  const setSlide = (n: number) => setSlideRaw(Math.max(0, Math.min(lesson.slides.length - 1, n)))
  // Small screens show one part at a time; wide screens show lecture and activity together.
  const [view, setView] = useState<View>("lecture")
  // Which material is open in the dock. The transcript starts open, so the words are always
  // on the same screen as the lecture and the activity; on wide screens any tab can be closed.
  const [material, setMaterial] = useState<Material | null>("transcript")

  // A recorded lecture: the transcript follows the video and can move it.
  const videoRef = useRef<HTMLVideoElement>(null)
  const [time, setTime] = useState(0)
  const selfHosted = !!lesson.videoUrl && !youtubeId(lesson.videoUrl)
  const timed = selfHosted && lesson.transcript.some((t) => t.start !== undefined)
  const speaking = timed
    ? lesson.transcript.findLastIndex((t) => t.start !== undefined && t.start <= time + 0.25)
    : -1

  function seek(seconds: number) {
    const v = videoRef.current
    if (!v) return
    v.currentTime = seconds
    setTime(seconds)
    v.play().catch(() => {})
    setView("lecture")
  }

  function showView(next: View) {
    setView(next)
    if (next === "materials") setMaterial((m) => m ?? "transcript")
  }

  const paneFocus = "focus-visible:outline-offset-[-3px]"

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className={cn("grid min-h-0 flex-1 lg:grid-cols-2", view === "materials" && "max-lg:hidden")}>
        <section
          aria-label="Lecture"
          tabIndex={0}
          className={cn("lesson-pane fit-text py-5 lg:border-r-2 lg:border-dashed lg:border-chalk-line lg:pr-8", paneFocus, view !== "lecture" && "max-lg:hidden")}
        >
          <Lecture
            title={lesson.title}
            videoUrl={lesson.videoUrl}
            captionsUrl={lesson.captionsUrl}
            videoRef={videoRef}
            onTime={setTime}
            slides={lesson.slides}
            transcript={lesson.transcript}
            slide={slide}
            setSlide={setSlide}
            onDone={() => showView("activity")}
            transcriptOpen={material === "transcript"}
            nowSaying={speaking >= 0 ? lesson.transcript[speaking].text : undefined}
          />
        </section>
        <section
          aria-label="Activity"
          tabIndex={0}
          className={cn("lesson-pane fit-text py-5 lg:pl-8", paneFocus, view !== "activity" && "max-lg:hidden")}
        >
          <ActivityRunner activity={lesson.activity} lessonId={lesson.id || undefined} nextHref={nextHref} />
        </section>
      </div>

      <section
        aria-label="Lesson materials"
        className={cn("flex min-h-0 flex-col lg:border-t-2 lg:border-dashed lg:border-chalk-line", view !== "materials" && "max-lg:hidden", "max-lg:flex-1 max-lg:pt-3")}
      >
        <div className="grid grid-cols-4 gap-x-1 lg:flex lg:flex-wrap lg:pt-2">
          {MATERIALS.map((m) => {
            const open = material === m.id
            return (
              <button
                key={m.id}
                type="button"
                aria-expanded={open}
                aria-controls="lesson-material"
                // On small screens Materials is its own view, so a tab always shows something.
                onClick={() => setMaterial(open && wide ? null : m.id)}
                className={cn(
                  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-t-md px-1 text-[0.9375rem] font-bold leading-tight transition-colors duration-[var(--dur-fast)] sm:px-4 sm:text-lg",
                  open ? "bg-paper text-ink" : "text-chalk-dim hover:text-chalk"
                )}
              >
                {m.label}
                {open ? <ChevronDown aria-hidden className="size-4 max-lg:hidden" /> : <ChevronUp aria-hidden className="size-4 max-lg:hidden" />}
              </button>
            )
          })}
        </div>

        {material && (
          <div
            id="lesson-material"
            role="region"
            aria-label={MATERIALS.find((m) => m.id === material)?.label}
            tabIndex={0}
            className={cn("paper lesson-pane rounded-t-none px-5 py-5 max-lg:flex-1 sm:px-10 lg:max-h-[min(28dvh,calc(100dvh-40rem))]", "focus-visible:outline-offset-[-3px]")}
          >
            {material === "transcript" && (
              <div className="max-w-[70ch] space-y-3 text-lg leading-relaxed">
                {lesson.transcript.length === 0 && <p className="text-ink-dim">No transcript yet.</p>}
                {lesson.transcript.map((t, i) => (
                  <p key={i} className={cn("-mx-3 rounded px-3 py-1 transition-colors duration-[var(--dur)]", i === speaking && "bg-[#fbf0c6]")}>
                    {timed && t.start !== undefined ? (
                      <button
                        type="button"
                        onClick={() => seek(t.start!)}
                        className={cn(
                          "tabular mr-3 rounded px-2 py-1 align-baseline text-sm font-bold",
                          i === speaking ? "bg-ink text-paper" : "bg-[#e9ece6] text-ink hover:bg-[#dfe3dc]"
                        )}
                        aria-label={`Play the video from ${formatTime(t.start)}`}
                      >
                        {formatTime(t.start)}
                      </button>
                    ) : t.start !== undefined ? (
                      <span className="tabular mr-3 text-sm font-bold text-ink-dim">{formatTime(t.start)}</span>
                    ) : lesson.slides.length > 0 && !lesson.videoUrl ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSlide(t.slide)
                          setView("lecture")
                        }}
                        className={cn(
                          "mr-3 rounded px-2 py-1 align-baseline text-sm font-bold",
                          t.slide === slide ? "bg-ink text-paper" : "bg-[#e9ece6] text-ink hover:bg-[#dfe3dc]"
                        )}
                        aria-label={`Show slide ${t.slide + 1}`}
                      >
                        Slide {t.slide + 1}
                      </button>
                    ) : null}
                    {t.text}
                  </p>
                ))}
              </div>
            )}

            {material === "notes" && (
              <div className="max-w-[70ch]">
                {lesson.notes ? (
                  <ul className="list-disc space-y-2 pl-6 text-lg leading-relaxed">
                    {lesson.notes.split("\n").filter(Boolean).map((line, i) => <li key={i}><MathText text={line} /></li>)}
                  </ul>
                ) : (
                  <p className="text-ink-dim">No notes yet.</p>
                )}
                <Button variant="ink" className="no-print mt-5" onClick={() => window.print()}>
                  <Printer aria-hidden /> Print notes
                </Button>
              </div>
            )}

            {material === "slides" && (
              <>
                {lesson.slides.length === 0 && <p className="text-ink-dim">No slides for this lesson.</p>}
                <ol className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {lesson.slides.map((s, i) => (
                    <li key={i} className="rounded border-2 border-[#cfd6cf] p-4">
                      <p className="text-sm font-bold text-ink-dim">Slide {i + 1}</p>
                      <h3 className="mt-1 text-2xl"><MathText text={s.title} /></h3>
                      <p className="mt-2 whitespace-pre-line"><MathText text={s.body} /></p>
                    </li>
                  ))}
                </ol>
              </>
            )}

            {material === "resources" &&
              (resources.length === 0 ? (
                <p className="text-lg text-ink-dim">No downloads for this course yet. The library has more.</p>
              ) : (
                <ul className="space-y-3">
                  {resources.map((r) => (
                    <li key={r.id}>
                      {r.hasFile ? (
                        <a href={`/api/content/download/${r.id}`} className="inline-flex min-h-11 items-center gap-2 text-lg font-bold underline">
                          <Download aria-hidden className="size-5 shrink-0" /> {r.title}
                          <span className="font-normal text-ink-dim">({r.type}, PDF)</span>
                        </a>
                      ) : (
                        <p className="flex min-h-11 flex-wrap items-center gap-x-2 text-lg">
                          <span className="font-bold">{r.title}</span>
                          <span className="text-ink-dim">({r.type}) · File coming soon</span>
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              ))}
          </div>
        )}
      </section>

      {/* Phones and tablets: the three parts of the lesson on a pill of glass within reach of a thumb. */}
      <div
        role="group"
        aria-label="Part of the lesson to show"
        className="glass-pill glass-pill-row sticky bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-10 mb-3 mt-2 shrink-0 lg:hidden"
      >
        {VIEWS.map(({ id, label, Icon }) => (
          <button key={id} type="button" aria-pressed={view === id} onClick={() => showView(id)} className="pill-link">
            <Icon aria-hidden strokeWidth={view === id ? 2.5 : 2} />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
