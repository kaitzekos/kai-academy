import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "@/lib/auth-server"
import { prisma } from "@/lib/db"
import { writeFile, mkdir } from "fs/promises"
import { join } from "path"

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession()
    if (!session?.user || session.user.role !== "Admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const formData = await request.formData()
    const title = formData.get("title") as string
    const description = formData.get("description") as string
    const type = formData.get("type") as string
    const gradeLevel = formData.get("gradeLevel") as string
    const publicationType = formData.get("publicationType") as string
    const isbn = formData.get("isbn") as string | null
    const copyright = formData.get("copyright") as string | null
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "File is required" }, { status: 400 })
    }

    // Create content directory if it doesn't exist
    const contentDir = join(process.cwd(), "public", "content", type.toLowerCase())
    await mkdir(contentDir, { recursive: true })

    // Save file
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const fileName = `${Date.now()}-${file.name}`
    const filePath = join(contentDir, fileName)
    await writeFile(filePath, buffer)

    // Create database record
    const contentItem = await prisma.contentItem.create({
      data: {
        title,
        description: description || null,
        type: type as any,
        gradeLevel: gradeLevel || null,
        publicationType: publicationType as any,
        filePath: `content/${type.toLowerCase()}/${fileName}`,
        isbn: isbn || null,
        copyright: copyright || null,
      },
    })

    return NextResponse.json(contentItem, { status: 201 })
  } catch (error) {
    console.error("Error creating content:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

