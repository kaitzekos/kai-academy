import { redirect } from "next/navigation"
import { getServerSession } from "./auth-server"

export type Staff = { id: string; role: "Admin" | "Instructor"; isAdmin: boolean }

/** The signed-in admin or teacher, or null for everyone else. */
export async function getStaff(): Promise<Staff | null> {
  const session = await getServerSession()
  const role = session?.user?.role
  if (!session?.user?.id || (role !== "Admin" && role !== "Instructor")) return null
  return { id: session.user.id, role, isAdmin: role === "Admin" }
}

/** For pages only admins may open. Teachers are sent to their lessons, others to sign in. */
export async function requireAdminPage(): Promise<Staff> {
  const staff = await getStaff()
  if (!staff) redirect("/login")
  if (!staff.isAdmin) redirect("/admin/lessons")
  return staff
}

export async function requireStaffPage(): Promise<Staff> {
  const staff = await getStaff()
  if (!staff) redirect("/login")
  return staff
}
