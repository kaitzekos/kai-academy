import type { NextAuthConfig } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"
import { prisma } from "./db"

export const authConfig = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const user = await prisma.user.findUnique({
          where: { email: String(credentials.email).trim().toLowerCase() }
        })

        if (!user?.passwordHash) {
          return null
        }

        const valid = await bcrypt.compare(String(credentials.password), user.passwordHash)
        if (!valid) {
          return null
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        }
      }
    })
  ],
  callbacks: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async jwt({ token, user }: any) {
      // At sign-in, remember who this is.
      if (user) {
        token.id = user.id
        token.role = user.role
        return token
      }
      // On every later check, read the role again from the database. A token is only a
      // reminder of who signed in: if an admin changes someone's role or deletes the
      // account, that takes effect at once instead of when the token expires.
      if (!token.id) return null
      const current = await prisma.user.findUnique({ where: { id: token.id }, select: { role: true } })
      if (!current) return null // the account is gone: sign them out
      token.role = current.role
      return token
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async session({ session, token }: any) {
      // Copy the id and role from the token onto the session. (Written as one statement on
      // purpose: two lines starting with "(" and no semicolons once ran together as a call.)
      if (session.user) {
        Object.assign(session.user, { id: token.id, role: token.role })
      }
      return session
    }
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt" as const,
  },
} satisfies NextAuthConfig

