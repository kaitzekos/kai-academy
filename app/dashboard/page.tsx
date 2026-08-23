import { auth } from "@/lib/auth-helper"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user) {
    redirect("/login")
  }

  let gameSessions
  try {
    gameSessions = await prisma.gameSession.findMany({
    where: { userId: session.user.id },
    include: {
      game: true,
    },
      orderBy: { createdAt: "desc" },
      take: 20,
    })
  } catch (error) {
    console.error("Database error:", error)
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {session.user.name || session.user.email}!
          </p>
        </div>
        <div className="bg-destructive/10 border border-destructive rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-2 text-destructive">Database Connection Error</h2>
          <p className="text-muted-foreground mb-4">
            Unable to connect to the database. Please ensure your database is set up and running.
          </p>
        </div>
      </div>
    )
  }

  const stats = {
    totalGames: gameSessions.length,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    totalScore: gameSessions.reduce((sum: number, session: any) => sum + session.score, 0),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    totalTime: gameSessions.reduce((sum: number, session: any) => sum + session.timeSpent, 0),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    completedGames: gameSessions.filter((s: any) => s.completed).length,
    averageScore: gameSessions.length > 0
      ? Math.round(
          gameSessions.reduce((sum: number, session: typeof gameSessions[0]) => sum + session.score, 0) / gameSessions.length
        )
      : 0,
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const gamesByTitle = gameSessions.reduce((acc: Record<string, { game: any; sessions: any[]; bestScore: number; totalPlays: number }>, session: typeof gameSessions[0]) => {
    const title = session.game.title
    if (!acc[title]) {
      acc[title] = {
        game: session.game,
        sessions: [],
        bestScore: 0,
        totalPlays: 0,
      }
    }
    acc[title].sessions.push(session)
    acc[title].bestScore = Math.max(acc[title].bestScore, session.score)
    acc[title].totalPlays++
    return acc
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  }, {} as Record<string, { game: any; sessions: any[]; bestScore: number; totalPlays: number }>)

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {session.user.name || session.user.email}!
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Games Played
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalGames}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Average Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.averageScore}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Completed Games
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.completedGames}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Time Spent
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {Math.floor(stats.totalTime / 60)}m
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Game Performance */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold mb-6">Game Performance</h2>
        {Object.keys(gamesByTitle).length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground mb-4">
                You haven&apos;t played any games yet.
              </p>
              <Link href="/games">
                <Button>Start Playing</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {(Object.values(gamesByTitle) as Array<{ game: any; bestScore: number; totalPlays: number }>).map((item: { game: any; bestScore: number; totalPlays: number }) => {
              const { game, bestScore, totalPlays } = item
              return (
              <Card key={game.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{game.title}</CardTitle>
                    <Badge variant="secondary">Grade {game.gradeLevel}</Badge>
                  </div>
                  <CardDescription>{game.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Best Score:</span>
                      <span className="font-semibold">{bestScore}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Plays:</span>
                      <span className="font-semibold">{totalPlays}</span>
                    </div>
                  </div>
                  <Link href={`/games/${game.id}`} className="mt-4 block">
                    <Button className="w-full" variant="outline">
                      Play Again
                    </Button>
                  </Link>
                </CardContent>
              </Card>
              )
            })}
          </div>
        )}
      </div>

      {/* Recent Activity */}
      <div>
        <h2 className="text-2xl font-bold mb-6">Recent Activity</h2>
        {gameSessions.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No recent activity</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {gameSessions.map((session: typeof gameSessions[0]) => (
              <Card key={session.id}>
                <CardContent className="py-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">{session.game.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {new Date(session.createdAt).toLocaleDateString()} at{" "}
                        {new Date(session.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold">Score: {session.score}</div>
                      <div className="text-sm text-muted-foreground">
                        {Math.floor(session.timeSpent / 60)}:
                        {(session.timeSpent % 60).toString().padStart(2, "0")}
                      </div>
                      {session.completed && (
                        <Badge variant="default" className="mt-1">
                          Completed
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

