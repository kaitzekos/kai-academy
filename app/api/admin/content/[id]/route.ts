import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "@/lib/auth-server"
import { prisma } from "@/lib/db"
import { unlink } from "fs/promises"
import { join } from "path"

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession()
    if (!session?.user || session.user.role !== "Admin") {
      return NextResponse.json({ error: "Only admins can delete library items." }, { status: 403 })
    }

    const { id } = await params
    const item = await prisma.contentItem.findUnique({
      where: { id },
    })

    if (!item) {
      return NextResponse.json({ error: "Content not found" }, { status: 404 })
    }

    // Delete file
    try {
      const filePath = join(process.cwd(), "public", "content", item.filePath)
      await unlink(filePath)
    } catch (error) {
      console.error("Error deleting file:", error)
      // Continue even if file deletion fails
    }

    // Delete database record
    await prisma.contentItem.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting content:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

