"use client"

import { useState } from "react"
import Link from "next/link"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { AuthShell, FormError } from "@/components/auth/AuthShell"
import { cn } from "@/lib/utils"

const PATHS = [
  { teach: false, label: "I’m learning", hint: "Keep your stars on any device." },
  { teach: true, label: "I want to teach", hint: "Share free lessons as a volunteer." },
]

const checkRow = "flex min-h-11 items-start gap-3 text-base"
const checkBox = "mt-1 size-5 shrink-0 accent-[var(--chalk-yellow)]"

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    age13: false,
    wantsToTeach: false,
    teachTopics: "",
    teachNote: "",
    agreeLicence: false,
  })
  const [error, setError] = useState<{ message: string; field?: string }>({ message: "" })
  const [loading, setLoading] = useState(false)
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }))

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError({ message: "" })
    setLoading(true)
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) {
        setError({ message: data.error || "We couldn’t create your account. Please try again.", field: data.field })
        return
      }
      const result = await signIn("credentials", { email: form.email, password: form.password, redirect: false })
      router.push(result?.error ? "/login" : form.wantsToTeach ? "/dashboard?applied=1" : "/learn")
      router.refresh()
    } catch {
      setError({ message: "We couldn’t reach the server. Check your connection and try again." })
    } finally {
      setLoading(false)
    }
  }

  const invalid = (field: string) => (error.field === field ? { "aria-invalid": true, "aria-describedby": "register-error" } : {})

  return (
    <AuthShell
      title="Join free"
      lead="You don’t need an account to learn. An account keeps your stars on every device, and it is how teachers ask to share lessons."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <FormError id="register-error" message={error.message} />

        <fieldset>
          <legend className="mb-3 text-base font-bold">What brings you here?</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {PATHS.map((p) => (
              <label
                key={p.label}
                className={cn(
                  "flex min-h-16 cursor-pointer gap-3 rounded-md border-2 p-4 transition-colors duration-[var(--dur-fast)] has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-chalk-yellow",
                  form.wantsToTeach === p.teach ? "border-chalk-yellow" : "border-chalk-line hover:border-chalk-dim"
                )}
              >
                <input
                  type="radio"
                  name="path"
                  checked={form.wantsToTeach === p.teach}
                  onChange={() => set({ wantsToTeach: p.teach })}
                  className={checkBox}
                />
                <span>
                  <span className={cn("block font-bold", form.wantsToTeach === p.teach && "text-chalk-yellow")}>{p.label}</span>
                  <span className="block text-chalk-dim">{p.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <Label htmlFor="name">{form.wantsToTeach ? "Your name" : "Your name (optional)"}</Label>
          <Input id="name" autoComplete="name" required={form.wantsToTeach} value={form.name} onChange={(e) => set({ name: e.target.value })} {...invalid("name")} />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" required value={form.email} onChange={(e) => set({ email: e.target.value })} {...invalid("email")} />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            value={form.password}
            onChange={(e) => set({ password: e.target.value })}
            aria-describedby={error.field === "password" ? "register-error password-hint" : "password-hint"}
            aria-invalid={error.field === "password" || undefined}
          />
          <p id="password-hint" className="mt-2 text-chalk-dim">At least 8 characters.</p>
        </div>

        {form.wantsToTeach && (
          <fieldset className="flex flex-col gap-6 border-t-2 border-dashed border-chalk-line pt-6">
            <legend className="sr-only">Your request to teach</legend>
            <div>
              <Label htmlFor="teachTopics">What would you like to teach?</Label>
              <Input id="teachTopics" required value={form.teachTopics} onChange={(e) => set({ teachTopics: e.target.value })} placeholder="e.g. Grade 7 science, statics, Filipino" {...invalid("teachTopics")} />
            </div>
            <div>
              <Label htmlFor="teachNote">A short note about you (optional)</Label>
              <Textarea id="teachNote" rows={3} value={form.teachNote} onChange={(e) => set({ teachNote: e.target.value })} />
            </div>
            <label className={checkRow}>
              <input type="checkbox" required checked={form.agreeLicence} onChange={(e) => set({ agreeLicence: e.target.checked })} className={checkBox} {...invalid("agreeLicence")} />
              <span>
                I made the lessons I will share, or have the right to share them, and I agree to publish them under the{" "}
                <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noreferrer">
                  CC BY-NC-SA 4.0 licence<span className="sr-only"> (opens in a new tab)</span>
                </a>
                , free for everyone.
              </span>
            </label>
            <p className="text-chalk-dim">Kai reads every request. Until yours is answered, your account works as a learner account.</p>
          </fieldset>
        )}

        <label className={checkRow}>
          <input type="checkbox" required checked={form.age13} onChange={(e) => set({ age13: e.target.checked })} className={checkBox} {...invalid("age13")} />
          <span>
            I am 13 or older. <span className="text-chalk-dim">Younger? You can learn without an account, and your stars stay on this device.</span>
          </span>
        </label>

        <Button type="submit" size="lg" disabled={loading} aria-busy={loading}>
          {loading ? "Creating your account…" : form.wantsToTeach ? "Create account and ask to teach" : "Create account"}
        </Button>
        <p className="text-chalk-dim">
          We keep only what is on this form. Read the <Link href="/privacy" className="text-chalk">privacy page</Link>.
          Already have an account? <Link href="/login" className="font-bold text-chalk">Sign in</Link>
        </p>
      </form>
    </AuthShell>
  )
}
