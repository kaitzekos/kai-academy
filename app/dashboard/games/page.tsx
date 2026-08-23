import { getServerSession } from "@/lib/auth-server"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/db"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function GameHistoryPage() {
  const session = await getServerSession()
  if (!session?.user) {
    redirect("/login")
  }

  const gameSessions = await prisma.gameSession.findMany({
    where: { userId: session.user.id },
    include: {
      game: true,
    },
    orderBy: { createdAt: "desc" },
  })

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Game History</h1>
        <p className="text-muted-foreground">
          View all your game sessions and track your progress
        </p>
      </div>

      {gameSessions.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">
              You haven't played any games yet.
            </p>
            <Link href="/games">
              <Button>Start Playing</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {gameSessions.map((session: typeof gameSessions[0]) => (
            <Card key={session.id}>
              <CardContent className="py-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold">{session.game.title}</h3>
                      <Badge variant="secondary">Grade {session.game.gradeLevel}</Badge>
                      {session.completed && (
                        <Badge variant="default">Completed</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      {session.game.description}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Played on {new Date(session.createdAt).toLocaleDateString()} at{" "}
                      {new Date(session.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                  <div className="flex flex-col md:items-end gap-2">
                    <div className="text-2xl font-bold">Score: {session.score}</div>
                    <div className="text-sm text-muted-foreground">
                      Time: {Math.floor(session.timeSpent / 60)}:
                      {(session.timeSpent % 60).toString().padStart(2, "0")}
                    </div>
                    <Link href={`/games/${session.game.id}`}>
                      <Button variant="outline" size="sm">
                        Play Again
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

