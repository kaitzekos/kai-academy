import NextAuth from "next-auth"
import { authConfig } from "./auth"

// Create auth instance for server-side use
export const { auth } = NextAuth(authConfig)

