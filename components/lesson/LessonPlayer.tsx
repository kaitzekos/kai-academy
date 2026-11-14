"use client"

import { useState } from "react"
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Download, Printer } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ActivityRunner } from "@/components/activities/ActivityRunner"
import { MathText } from "@/components/chalk/MathText"
import type { Activity, Slide, TranscriptLine } from "@/lib/lesson-types"
import { cn } from "@/lib/utils"

type Resource = { id: string; title: string; type: string }
type View = "lecture" | "activity" | "materials"
type Material = "transcript" | "notes" | "slides" | "resources"

const VIEWS: { id: View; label: string }[] = [
  { id: "lecture", label: "Lecture" },
  { id: "activity", label: "Activity" },
  { id: "materials", label: "Materials" },
]
const MATERIALS: { id: Material; label: string }[] = [
  { id: "transcript", label: "Transcript" },
  { id: "notes", label: "Notes" },
  { id: "slides", label: "Slides" },
  { id: "resources", label: "Resources" },
]

function youtubeId(url: string) {
  const m = url.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/)
  return m?.[1] ?? null
}

function Lecture({
  title,
  videoUrl,
  captionsUrl,
  slides,
  transcript,
  slide,
  setSlide,
  onDone,
  transcriptOpen,
}: {
  title: string
  videoUrl: string | null
  captionsUrl: string | null
  slides: Slide[]
  transcript: TranscriptLine[]
  slide: number
  setSlide: (n: number) => void
  /** Small screens only: after the last slide, go to the activity. */
  onDone: () => void
  transcriptOpen: boolean
}) {
  if (videoUrl) {
    const yt = youtubeId(videoUrl)
    return (
      <div className="board-frame overflow-hidden">
        {yt ? (
          <iframe
            className="aspect-video w-full"
            src={`https://www.youtube-nocookie.com/embed/${yt}?cc_load_policy=1&rel=0`}
            title={`Lecture video: ${title}`}
            allow="encrypted-media; picture-in-picture; fullscreen"
            loading="lazy"
          />
        ) : (
          <video className="aspect-video w-full bg-black" controls preload="metadata">
            <source src={videoUrl} />
            {captionsUrl && <track kind="captions" src={captionsUrl} srcLang="en" label="English" default />}
            Your browser cannot play this video. The full transcript is in Materials.
          </video>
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
              transcriptOpen && "md:hidden"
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
          <Button className="md:hidden" onClick={onDone}>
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
  const [slide, setSlideRaw] = useState(0)
  const setSlide = (n: number) => setSlideRaw(Math.max(0, Math.min(lesson.slides.length - 1, n)))
  // Small screens show one part at a time; wide screens show lecture and activity together.
  const [view, setView] = useState<View>("lecture")
  // Which material is open in the dock. The transcript starts open, so the words are always
  // on the same screen as the lecture and the activity; any tab can be closed.
  const [material, setMaterial] = useState<Material | null>("transcript")

  function showView(next: View) {
    setView(next)
    if (next === "materials") setMaterial((m) => m ?? "transcript")
  }

  const paneFocus = "focus-visible:outline-offset-[-3px]"

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div role="group" aria-label="Part of the lesson to show" className="grid grid-cols-3 border-b-2 border-dashed border-chalk-line md:hidden">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={view === v.id}
            onClick={() => showView(v.id)}
            className={cn(
              "min-h-12 border-b-4 text-lg",
              view === v.id ? "border-chalk-yellow font-bold text-chalk-yellow" : "border-transparent text-chalk"
            )}
          >
            {v.label}
          </button>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 md:grid-cols-2">
        <section
          aria-label="Lecture"
          tabIndex={0}
          className={cn("lesson-pane fit-text py-5 md:border-r-2 md:border-dashed md:border-chalk-line md:pr-8", paneFocus, view !== "lecture" && "max-md:hidden")}
        >
          <Lecture
            title={lesson.title}
            videoUrl={lesson.videoUrl}
            captionsUrl={lesson.captionsUrl}
            slides={lesson.slides}
            transcript={lesson.transcript}
            slide={slide}
            setSlide={setSlide}
            onDone={() => showView("activity")}
            transcriptOpen={material === "transcript"}
          />
        </section>
        <section
          aria-label="Activity"
          tabIndex={0}
          className={cn("lesson-pane fit-text py-5 md:pl-8", paneFocus, view !== "activity" && "max-md:hidden")}
        >
          <ActivityRunner activity={lesson.activity} lessonId={lesson.id || undefined} nextHref={nextHref} />
        </section>
      </div>

      <section
        aria-label="Lesson materials"
        className={cn("flex min-h-0 flex-col md:border-t-2 md:border-dashed md:border-chalk-line", view !== "materials" && "max-md:hidden", "max-md:flex-1")}
      >
        <div className="flex flex-wrap gap-x-1 pt-2">
          {MATERIALS.map((m) => {
            const open = material === m.id
            return (
              <button
                key={m.id}
                type="button"
                aria-expanded={open}
                aria-controls="lesson-material"
                onClick={() => setMaterial(open ? null : m.id)}
                className={cn(
                  "inline-flex min-h-11 items-center gap-1.5 rounded-t-md px-4 text-lg font-bold transition-colors duration-[var(--dur-fast)]",
                  open ? "bg-paper text-ink" : "text-chalk-dim hover:text-chalk"
                )}
              >
                {m.label}
                {open ? <ChevronDown aria-hidden className="size-4" /> : <ChevronUp aria-hidden className="size-4" />}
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
            className={cn("paper lesson-pane rounded-t-none px-6 py-5 max-md:flex-1 sm:px-10 md:max-h-[min(28dvh,calc(100dvh-40rem))]", "focus-visible:outline-offset-[-3px]")}
          >
            {material === "transcript" && (
              <div className="max-w-[70ch] space-y-4 text-lg leading-relaxed">
                {lesson.transcript.length === 0 && <p className="text-ink-dim">No transcript yet.</p>}
                {lesson.transcript.map((t, i) => (
                  <p key={i}>
                    {lesson.slides.length > 0 && !lesson.videoUrl ? (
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
                    {lesson.notes.split("\n").filter(Boolean).map((line, i) => <li key={i}>{line}</li>)}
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
                <ol className="grid gap-5 md:grid-cols-3">
                  {lesson.slides.map((s, i) => (
                    <li key={i} className="rounded border-2 border-[#cfd6cf] p-4">
                      <p className="text-sm font-bold text-ink-dim">Slide {i + 1}</p>
                      <h3 className="mt-1 text-2xl">{s.title}</h3>
                      <p className="mt-2 whitespace-pre-line">{s.body}</p>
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
                      <a href={`/api/content/download/${r.id}`} className="inline-flex min-h-11 items-center gap-2 text-lg font-bold underline">
                        <Download aria-hidden className="size-5" /> {r.title}
                        <span className="font-normal text-ink-dim">({r.type}, PDF)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              ))}
          </div>
        )}
      </section>
    </div>
  )
}
