"use client"

import { useState } from "react"
import Link from "next/link"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AuthShell, FormError } from "@/components/auth/AuthShell"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const result = await signIn("credentials", { email, password, redirect: false })
      if (result?.error) {
        setError("That email and password don’t match an account. Check them and try again.")
      } else {
        router.push("/dashboard")
        router.refresh()
      }
    } catch {
      setError("We couldn’t reach the server. Check your connection and try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Welcome back" lead="Sign in to keep your stars and pick up where you left off.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <FormError id="login-error" message={error} />
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "login-error" : undefined}
            required
          />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "login-error" : undefined}
            required
          />
        </div>
        <Button type="submit" size="lg" disabled={loading} aria-busy={loading}>
          {loading ? "Signing in…" : "Sign in"}
        </Button>
        <p className="text-chalk-dim">
          New here? <Link href="/register" className="font-bold text-chalk">Create a free account</Link>
        </p>
      </form>
    </AuthShell>
  )
}
