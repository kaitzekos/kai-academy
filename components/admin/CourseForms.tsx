"use client"

import { useActionState, useEffect, useRef } from "react"
import { createCourse, createSubject, type FormState } from "@/app/admin/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect } from "@/components/ui/native-select"
import { LEVELS, SUBJECT_COLORS } from "@/lib/levels"
import { FormMessage } from "./AdminNav"

function useResetOnSuccess(state: FormState) {
  const ref = useRef<HTMLFormElement>(null)
  useEffect(() => {
    if (state?.ok) ref.current?.reset()
  }, [state])
  return ref
}

export function SubjectForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(createSubject, undefined)
  const ref = useResetOnSuccess(state)
  return (
    <form ref={ref} action={action} className="flex flex-col gap-5">
      <div>
        <Label htmlFor="subject-name">Name</Label>
        <Input id="subject-name" name="name" required />
      </div>
      <div>
        <Label htmlFor="subject-description">Short description</Label>
        <Input id="subject-description" name="description" />
      </div>
      <div>
        <Label htmlFor="subject-color">Chalk colour</Label>
        <NativeSelect id="subject-color" name="color" defaultValue="blue">
          {SUBJECT_COLORS.map((c) => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}
        </NativeSelect>
      </div>
      <FormMessage state={state} />
      <div><Button type="submit" disabled={pending}>Add subject</Button></div>
    </form>
  )
}

export function CourseForm({ subjects }: { subjects: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createCourse, undefined)
  const ref = useResetOnSuccess(state)
  return (
    <form ref={ref} action={action} className="flex flex-col gap-5">
      <div>
        <Label htmlFor="course-subject">Subject</Label>
        <NativeSelect id="course-subject" name="subjectId" required defaultValue="">
          <option value="">Choose a subject</option>
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </NativeSelect>
      </div>
      <div>
        <Label htmlFor="course-title">Title</Label>
        <Input id="course-title" name="title" required />
      </div>
      <div>
        <Label htmlFor="course-summary">One-line summary</Label>
        <Input id="course-summary" name="summary" />
      </div>
      <div>
        <Label htmlFor="course-level">Level</Label>
        <NativeSelect id="course-level" name="level" required defaultValue="">
          <option value="">Choose a level</option>
          {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.long}</option>)}
        </NativeSelect>
      </div>
      <FormMessage state={state} />
      <div><Button type="submit" disabled={pending}>Add course</Button></div>
    </form>
  )
}
