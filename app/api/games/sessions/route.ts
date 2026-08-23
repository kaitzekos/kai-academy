import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "@/lib/auth-server"
import { prisma } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { gameId, score, timeSpent, completed } = body

    if (!gameId || score === undefined || timeSpent === undefined) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    const gameSession = await prisma.gameSession.create({
      data: {
        userId: session.user.id,
        gameId,
        score,
        timeSpent,
        completed: completed || false,
      },
    })

    return NextResponse.json(gameSession, { status: 201 })
  } catch (error) {
    console.error("Error creating game session:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const gameId = searchParams.get("gameId")

    const where: any = { userId: session.user.id }
    if (gameId) {
      where.gameId = gameId
    }

    const sessions = await prisma.gameSession.findMany({
      where,
      include: {
        game: true,
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    })

    return NextResponse.json(sessions)
  } catch (error) {
    console.error("Error fetching game sessions:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

