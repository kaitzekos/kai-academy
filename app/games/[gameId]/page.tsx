import { prisma } from "@/lib/db"
import { notFound } from "next/navigation"
import { GamePlayer } from "@/components/games/GamePlayer"

interface PageProps {
  params: Promise<{ gameId: string }>
}

export default async function GamePage({ params }: PageProps) {
  const { gameId } = await params
  const game = await prisma.game.findUnique({
    where: { id: gameId },
  })

  if (!game) {
    notFound()
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <GamePlayer game={game} />
    </div>
  )
}

