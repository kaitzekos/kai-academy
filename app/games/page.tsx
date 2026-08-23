import { prisma } from "@/lib/db"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { GameFilters } from "@/components/games/GameFilters"

interface PageProps {
  searchParams: Promise<{ grade?: string; search?: string }>
}

export default async function GamesPage({ searchParams }: PageProps) {
  const { grade, search } = await searchParams

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: any = {}
  if (grade && grade !== "all") {
    where.gradeLevel = grade
  }
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
    ]
  }

  let games
  try {
    games = await prisma.game.findMany({
      where,
      orderBy: { createdAt: "desc" },
    })
  } catch (error) {
    console.error("Database error:", error)
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4">Math Games</h1>
          <p className="text-xl text-muted-foreground">
            Play interactive math games tailored to your grade level. Practice makes perfect!
          </p>
        </div>
        <div className="bg-destructive/10 border border-destructive rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-2 text-destructive">Database Connection Error</h2>
          <p className="text-muted-foreground mb-4">
            Unable to connect to the database. Please ensure:
          </p>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground mb-4">
            <li>Your PostgreSQL database is running</li>
            <li>The DATABASE_URL environment variable is set correctly in your .env file</li>
            <li>You have run database migrations: <code className="bg-muted px-2 py-1 rounded">npx prisma migrate dev</code></li>
          </ul>
          <p className="text-sm text-muted-foreground">
            Error: {error instanceof Error ? error.message : "Unknown error"}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-4">Math Games</h1>
        <p className="text-xl text-muted-foreground">
          Play interactive math games tailored to your grade level. Practice makes perfect!
        </p>
      </div>

      <GameFilters currentGrade={grade} currentSearch={search} />

      {games.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No games found. Try adjusting your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {games.map((game: typeof games[0]) => (
            <Card key={game.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle>{game.title}</CardTitle>
                  <Badge variant="secondary">Grade {game.gradeLevel}</Badge>
                </div>
                {game.description && (
                  <CardDescription className="line-clamp-3">{game.description}</CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <Link href={`/games/${game.id}`}>
                  <Button className="w-full">Play Game</Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

