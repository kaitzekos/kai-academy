import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { readFile } from "fs/promises"
import { join } from "path"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const item = await prisma.contentItem.findUnique({
      where: { id },
    })

    if (!item) {
      return NextResponse.json({ error: "Content not found" }, { status: 404 })
    }

    // In production, you might want to use cloud storage (S3, etc.)
    // For now, we'll use local file system
    const filePath = join(process.cwd(), "public", "content", item.filePath)

    try {
      const fileBuffer = await readFile(filePath)
      const fileName = item.filePath.split("/").pop() || item.title

      return new NextResponse(fileBuffer, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${fileName}"`,
        },
      })
    } catch {
      return NextResponse.json(
        { error: "This file isn’t on the server yet. Ask the teacher to upload it." },
        { status: 404 }
      )
    }
  } catch (error) {
    console.error("Download error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

