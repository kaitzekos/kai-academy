import { getServerSession } from "@/lib/auth-server"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/db"
import { GameManager } from "@/components/admin/GameManager"

export default async function AdminGamesPage() {
  const session = await getServerSession()
  if (!session?.user || session.user.role !== "Admin") {
    redirect("/login")
  }

  const games = await prisma.game.findMany({
    orderBy: { createdAt: "desc" },
  })

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Manage Games</h1>
        <p className="text-muted-foreground">
          Add, edit, or remove math games
        </p>
      </div>

      <GameManager initialGames={games} />
    </div>
  )
}

