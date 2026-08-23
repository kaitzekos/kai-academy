import NextAuth from "next-auth"
import { authConfig } from "@/lib/auth"

const { handlers } = NextAuth({
  ...authConfig,
  secret: process.env.NEXTAUTH_SECRET,
})

export const { GET, POST } = handlers

// Ensure this route is dynamic
export const dynamic = "force-dynamic"

