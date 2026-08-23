import { getServerSession } from "@/lib/auth-server"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/db"
import { ContentManager } from "@/components/admin/ContentManager"

export default async function AdminContentPage() {
  const session = await getServerSession()
  if (!session?.user || session.user.role !== "Admin") {
    redirect("/login")
  }

  const contentItems = await prisma.contentItem.findMany({
    orderBy: { createdAt: "desc" },
  })

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Manage Content</h1>
        <p className="text-muted-foreground">
          Upload and manage training modules, books, workbooks, and laboratory manuals
        </p>
      </div>

      <ContentManager initialItems={contentItems} />
    </div>
  )
}

