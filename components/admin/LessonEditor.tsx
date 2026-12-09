"use client"

import { useActionState, useState } from "react"
import { saveLesson, type FormState } from "@/app/admin/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { FormMessage } from "./AdminNav"

export type LessonDraft = {
  id?: string
  courseId: string
  number: number
  title: string
  slug: string
  summary: string
  durationMinutes: number
  videoUrl: string
  captionsUrl: string
  slides: string
  transcript: string
  notes: string
  published: boolean
  activityType: "choice" | "arithmetic" | "flashcards"
  activityTitle: string
  activityText: string
  arithmetic: { operation: string; max: number; count: number; answerStyle: string; timeLimit: number }
}

const HELP = {
  choice: "One question per block, separated by a blank line. Start the question with Q:, each answer with - and mark the right answer with *. An optional line starting with > explains the answer.",
  flashcards: "One card per line: the front, then ::, then the back.",
} as const

function Hint({ id, children }: { id: string; children: React.ReactNode }) {
  return <p id={id} className="mt-2 text-chalk-dim">{children}</p>
}

export function LessonEditor({ draft, courses, canPublish }: { draft: LessonDraft; courses: { id: string; label: string }[]; canPublish: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveLesson, undefined)
  const [type, setType] = useState(draft.activityType)

  return (
    <form action={action} className="flex max-w-4xl flex-col gap-8">
      {draft.id && <input type="hidden" name="id" value={draft.id} />}

      <fieldset className="grid gap-6 sm:grid-cols-[1fr_8rem]">
        <legend className="mb-4 font-display text-3xl font-bold text-chalk-pink">The lesson</legend>
        <div>
          <Label htmlFor="courseId">Course</Label>
          <NativeSelect id="courseId" name="courseId" defaultValue={draft.courseId} required>
            <option value="">Choose a course</option>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </NativeSelect>
        </div>
        <div>
          <Label htmlFor="number">Number</Label>
          <Input id="number" name="number" type="number" min={1} defaultValue={draft.number} required className="tabular" />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="title">Title</Label>
          <Input id="title" name="title" defaultValue={draft.title} required />
        </div>
        <div>
          <Label htmlFor="summary">One-line summary</Label>
          <Input id="summary" name="summary" defaultValue={draft.summary} />
        </div>
        <div>
          <Label htmlFor="durationMinutes">Minutes</Label>
          <Input id="durationMinutes" name="durationMinutes" type="number" min={1} defaultValue={draft.durationMinutes} className="tabular" />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="slug">Web address</Label>
          <Input id="slug" name="slug" defaultValue={draft.slug} aria-describedby="slug-hint" />
          <Hint id="slug-hint">Leave blank to make one from the title.</Hint>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-6">
        <legend className="mb-4 font-display text-3xl font-bold text-chalk-pink">Left side: the lecture</legend>
        <div>
          <Label htmlFor="videoUrl">Video link (optional)</Label>
          <Input id="videoUrl" name="videoUrl" type="url" defaultValue={draft.videoUrl} aria-describedby="video-hint" placeholder="https://www.youtube.com/watch?v=…" />
          <Hint id="video-hint">A YouTube link or a video file. Without one, the slides play as a chalk talk.</Hint>
        </div>
        <div>
          <Label htmlFor="captionsUrl">Captions file (for uploaded videos)</Label>
          <Input id="captionsUrl" name="captionsUrl" defaultValue={draft.captionsUrl} aria-describedby="captions-hint" />
          <Hint id="captions-hint">A WebVTT (.vtt) file. Videos need captions to meet accessibility law.</Hint>
        </div>
        <div>
          <Label htmlFor="slides">Slides</Label>
          <Textarea id="slides" name="slides" rows={9} defaultValue={draft.slides} aria-describedby="slides-hint" />
          <Hint id="slides-hint">Separate slides with a line containing only ---. The first line of each slide is its title. A line such as Picture: /lessons/my-lesson/slides/1.png shows that picture as the slide.</Hint>
        </div>
        <div>
          <Label htmlFor="transcript">What you say (transcript)</Label>
          <Textarea id="transcript" name="transcript" rows={9} defaultValue={draft.transcript} aria-describedby="transcript-hint" />
          <Hint id="transcript-hint">One paragraph per slide, separated by a blank line. For a video, start a paragraph with its time, like [1:05], so learners can jump there.</Hint>
        </div>
        <div>
          <Label htmlFor="notes">Notes</Label>
          <Textarea id="notes" name="notes" rows={6} defaultValue={draft.notes} aria-describedby="notes-hint" />
          <Hint id="notes-hint">One point per line. Learners can print these.</Hint>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-6">
        <legend className="mb-4 font-display text-3xl font-bold text-chalk-pink">Right side: the activity</legend>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <Label htmlFor="activityType">Kind of activity</Label>
            <NativeSelect id="activityType" name="activityType" value={type} onChange={(e) => setType(e.target.value as LessonDraft["activityType"])}>
              <option value="choice">Multiple choice</option>
              <option value="arithmetic">Arithmetic drill</option>
              <option value="flashcards">Flashcards</option>
            </NativeSelect>
          </div>
          <div>
            <Label htmlFor="activityTitle">Activity title</Label>
            <Input id="activityTitle" name="activityTitle" defaultValue={draft.activityTitle} />
          </div>
        </div>

        {type === "arithmetic" ? (
          <div className="grid gap-6 sm:grid-cols-3">
            <div>
              <Label htmlFor="operation">Operation</Label>
              <NativeSelect id="operation" name="operation" defaultValue={draft.arithmetic.operation}>
                <option value="+">Adding (+)</option>
                <option value="-">Taking away (−)</option>
                <option value="×">Multiplying (×)</option>
              </NativeSelect>
            </div>
            <div>
              <Label htmlFor="max">Largest number</Label>
              <Input id="max" name="max" type="number" min={2} max={1000} defaultValue={draft.arithmetic.max} className="tabular" />
            </div>
            <div>
              <Label htmlFor="count">How many problems</Label>
              <Input id="count" name="count" type="number" min={1} max={30} defaultValue={draft.arithmetic.count} className="tabular" />
            </div>
            <div>
              <Label htmlFor="answerStyle">Answers</Label>
              <NativeSelect id="answerStyle" name="answerStyle" defaultValue={draft.arithmetic.answerStyle}>
                <option value="choice">Tap one of four</option>
                <option value="type">Type the answer</option>
              </NativeSelect>
            </div>
            <div>
              <Label htmlFor="timeLimit">Clock in seconds</Label>
              <Input id="timeLimit" name="timeLimit" type="number" min={0} defaultValue={draft.arithmetic.timeLimit || ""} aria-describedby="time-hint" className="tabular" />
              <Hint id="time-hint">Optional. Learners can always pause it or turn it off.</Hint>
            </div>
          </div>
        ) : (
          <div>
            <Label htmlFor="activityText">{type === "choice" ? "Questions" : "Cards"}</Label>
            <Textarea
              key={type}
              id="activityText"
              name="activityText"
              rows={14}
              defaultValue={draft.activityType === type ? draft.activityText : ""}
              aria-describedby="activity-hint"
              className="text-base"
            />
            <Hint id="activity-hint">{HELP[type]}</Hint>
          </div>
        )}
      </fieldset>

      {canPublish ? (
        <label className="flex min-h-11 items-center gap-3 text-lg">
          <input type="checkbox" name="published" defaultChecked={draft.published} className="size-5 accent-[var(--chalk-yellow)]" />
          Published (learners can see it)
        </label>
      ) : (
        <p className="max-w-[60ch] text-lg text-chalk-dim">
          Saving keeps this lesson as a draft. Kai reviews drafts and publishes them. Your lesson is shared under the
          CC BY-NC-SA 4.0 licence, like every Kai Academy lesson.
        </p>
      )}

      <div className="flex flex-col gap-3">
        <FormMessage state={state} />
        <div>
          <Button type="submit" size="lg" disabled={pending} aria-busy={pending}>
            {pending ? "Saving…" : canPublish ? "Save lesson" : "Save draft"}
          </Button>
        </div>
      </div>
    </form>
  )
}
