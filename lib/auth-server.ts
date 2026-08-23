import { auth } from "@/lib/auth-helper"

// Helper function to get server session in NextAuth v5
export async function getServerSession() {
  return await auth()
}
