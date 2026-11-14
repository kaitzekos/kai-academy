import { requireStaffPage } from "@/lib/authz"
import { AdminNav } from "@/components/admin/AdminNav"

/** The workroom for admins and volunteer teachers. Admin-only pages check again themselves. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaffPage()

  return (
    <div className="mx-auto grid max-w-[90rem] gap-10 px-4 pt-6 sm:px-8 lg:grid-cols-[14rem_1fr] lg:px-16">
      <AdminNav isAdmin={staff.isAdmin} />
      <div className="min-w-0">{children}</div>
    </div>
  )
}
