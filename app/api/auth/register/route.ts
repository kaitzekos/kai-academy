import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import bcrypt from "bcryptjs"

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "")
const fail = (error: string, field?: string, status = 400) => NextResponse.json({ error, field }, { status })

/**
 * Create an account. Everyone starts as a learner; nobody can choose their own role.
 * Someone who wants to teach leaves a request that an admin answers on the People page.
 * We store as little as possible: email, password hash, an optional name, and for
 * teaching requests what they would teach, a short note and when they agreed to the licence.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const name = text(body.name, 80)
    const email = text(body.email, 200).toLowerCase()
    const password = typeof body.password === "string" ? body.password : ""
    const wantsToTeach = body.wantsToTeach === true
    const teachTopics = text(body.teachTopics, 200)
    const teachNote = text(body.teachNote, 1000)

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Enter a valid email address, like name@example.com.", "email")
    if (password.length < 8) return fail("Use at least 8 characters for your password.", "password")
    if (body.age13 !== true) return fail("Accounts are for people aged 13 or older. You can learn without an account.", "age13")
    if (wantsToTeach) {
      if (!name) return fail("Tell us your name, so learners know who teaches the lesson.", "name")
      if (!teachTopics) return fail("Tell us what you would like to teach.", "teachTopics")
      if (body.agreeLicence !== true) return fail("To teach here, you need to agree to share your lessons under the open licence.", "agreeLicence")
    }

    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) return fail("An account with this email already exists. Try signing in instead.", "email", 409)

    const user = await prisma.user.create({
      data: {
        name: name || null,
        email,
        passwordHash: await bcrypt.hash(password, 12),
        role: "Student",
        wantsToTeach,
        teachTopics: wantsToTeach ? teachTopics : null,
        teachNote: wantsToTeach && teachNote ? teachNote : null,
        licenceAgreedAt: wantsToTeach ? new Date() : null,
      },
    })

    return NextResponse.json({ message: "Account created", userId: user.id }, { status: 201 })
  } catch (error) {
    console.error("Registration error:", error)
    return fail("Something went wrong on our side. Please try again.", undefined, 500)
  }
}
