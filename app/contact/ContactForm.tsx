"use client"

import { useState } from "react"
import { Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

/** Opens the visitor's own email app with the message filled in. No message is stored on our server. */
export function ContactForm({ email }: { email: string }) {
  const [form, setForm] = useState({ name: "", subject: "", message: "" })
  const href = `mailto:${email}?subject=${encodeURIComponent(form.subject || "Hello")}&body=${encodeURIComponent(
    `${form.message}\n\n${form.name}`
  )}`

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(e) => {
        e.preventDefault()
        window.location.href = href
      }}
    >
      <div>
        <Label htmlFor="c-name">Your name</Label>
        <Input id="c-name" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </div>
      <div>
        <Label htmlFor="c-subject">What is it about?</Label>
        <Input id="c-subject" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
      </div>
      <div>
        <Label htmlFor="c-message">Message</Label>
        <Textarea id="c-message" rows={6} required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
      </div>
      <p className="text-chalk-dim">This opens your email app with the message ready to send.</p>
      <div>
        <Button type="submit" size="lg"><Send aria-hidden /> Write the email</Button>
      </div>
    </form>
  )
}
