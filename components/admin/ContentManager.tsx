"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect } from "@/components/ui/native-select"

type Item = { id: string; title: string; type: string; publicationType: string; gradeLevel: string | null; course: string | null }

const TYPE_LABEL: Record<string, string> = { TrainingModule: "Training module", Book: "Book", Workbook: "Workbook", LabManual: "Lab manual" }

export function ContentManager({ items, courses }: { items: Item[]; courses: { id: string; label: string }[] }) {
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const [publication, setPublication] = useState("Local")
  const [message, setMessage] = useState<{ error?: string; ok?: string }>({})
  const [busy, setBusy] = useState(false)

  async function upload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true)
    setMessage({})
    try {
      const res = await fetch("/api/admin/content", { method: "POST", body: new FormData(e.currentTarget) })
      const data = await res.json()
      if (!res.ok) return setMessage({ error: data.error })
      formRef.current?.reset()
      setPublication("Local")
      setMessage({ ok: `Added ${data.title}.` })
      router.refresh()
    } catch {
      setMessage({ error: "The upload didn’t reach the server. Check your connection and try again." })
    } finally {
      setBusy(false)
    }
  }

  async function remove(item: Item) {
    if (!window.confirm(`Delete “${item.title}” and its file? This cannot be undone.`)) return
    const res = await fetch(`/api/admin/content/${item.id}`, { method: "DELETE" })
    setMessage(res.ok ? { ok: `Deleted ${item.title}.` } : { error: "That item couldn’t be deleted. Try again." })
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-12">
      <p role="status" aria-live="polite" className={message.error ? "font-bold text-chalk-error" : "font-bold text-chalk-green"}>
        {message.error ?? message.ok ?? ""}
      </p>

      {items.length === 0 ? (
        <p className="text-xl text-chalk-dim">The library is empty.</p>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t-2 border-dashed border-chalk-line py-3 last:border-b-2">
              <span className="flex-1">
                <span className="block text-lg font-bold">{item.title}</span>
                <span className="block text-chalk-dim">
                  {TYPE_LABEL[item.type]} · {item.publicationType}
                  {item.gradeLevel ? ` · Grade ${item.gradeLevel}` : ""}
                  {item.course ? ` · ${item.course}` : ""}
                </span>
              </span>
              <Button variant="danger" size="sm" onClick={() => remove(item)}>
                <Trash2 aria-hidden className="size-4" /> Delete<span className="sr-only"> {item.title}</span>
              </Button>
            </li>
          ))}
        </ul>
      )}

      <section aria-labelledby="upload-title" className="board-frame max-w-3xl p-6 sm:p-8">
        <h2 id="upload-title" className="mb-6 text-3xl text-chalk-pink">Add to the library</h2>
        <form ref={formRef} onSubmit={upload} className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="lib-title">Title</Label>
            <Input id="lib-title" name="title" required />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="lib-description">Description</Label>
            <Input id="lib-description" name="description" />
          </div>
          <div>
            <Label htmlFor="lib-type">Type</Label>
            <NativeSelect id="lib-type" name="type" defaultValue="TrainingModule">
              {Object.entries(TYPE_LABEL).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </NativeSelect>
          </div>
          <div>
            <Label htmlFor="lib-grade">Grade level</Label>
            <Input id="lib-grade" name="gradeLevel" placeholder="e.g. 1-3 or All" />
          </div>
          <div>
            <Label htmlFor="lib-publication">Publication</Label>
            <NativeSelect id="lib-publication" name="publicationType" value={publication} onChange={(e) => setPublication(e.target.value)}>
              <option value="Local">Local circulation</option>
              <option value="National">National (with ISBN)</option>
              <option value="International">International (with copyright)</option>
            </NativeSelect>
          </div>
          <div>
            <Label htmlFor="lib-course">Course (optional)</Label>
            <NativeSelect id="lib-course" name="courseId" defaultValue="">
              <option value="">Not linked to a course</option>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </NativeSelect>
          </div>
          {publication === "National" && (
            <div>
              <Label htmlFor="lib-isbn">ISBN</Label>
              <Input id="lib-isbn" name="isbn" required />
            </div>
          )}
          {publication === "International" && (
            <div>
              <Label htmlFor="lib-copyright">Copyright line</Label>
              <Input id="lib-copyright" name="copyright" required />
            </div>
          )}
          <div className="sm:col-span-2">
            <Label htmlFor="lib-file">PDF file</Label>
            <Input id="lib-file" name="file" type="file" accept="application/pdf,.pdf" required aria-describedby="lib-file-hint" />
            <p id="lib-file-hint" className="mt-2 text-chalk-dim">PDF only, up to 50 MB.</p>
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" size="lg" disabled={busy} aria-busy={busy}>{busy ? "Uploading…" : "Upload"}</Button>
          </div>
        </form>
      </section>
    </div>
  )
}
