import { NextRequest, NextResponse } from "next/server"
import { writeFile, mkdir } from "fs/promises"
import { join } from "path"
import type { ContentType, PublicationType } from "@prisma/client"
import { getServerSession } from "@/lib/auth-server"
import { prisma } from "@/lib/db"
import { slugify } from "@/lib/lesson-format"

const TYPES: ContentType[] = ["TrainingModule", "Book", "Workbook", "LabManual"]
const PUBLICATIONS: PublicationType[] = ["Local", "National", "International"]
const MAX_BYTES = 50 * 1024 * 1024

/** Upload a library PDF. Files live under public/content/<type>/ and filePath is stored relative to public/content. */
export async function POST(request: NextRequest) {
  const session = await getServerSession()
  if (session?.user?.role !== "Admin") {
    return NextResponse.json({ error: "Only admins can add library items." }, { status: 403 })
  }

  try {
    const fd = await request.formData()
    const get = (k: string) => String(fd.get(k) ?? "").trim()
    const title = get("title")
    const type = get("type") as ContentType
    const publicationType = get("publicationType") as PublicationType
    const file = fd.get("file")

    if (!title) return NextResponse.json({ error: "Give the item a title." }, { status: 400 })
    if (!TYPES.includes(type)) return NextResponse.json({ error: "Choose a type." }, { status: 400 })
    if (!PUBLICATIONS.includes(publicationType)) return NextResponse.json({ error: "Choose a publication type." }, { status: 400 })
    if (publicationType === "National" && !get("isbn")) return NextResponse.json({ error: "National publications need an ISBN." }, { status: 400 })
    if (publicationType === "International" && !get("copyright")) return NextResponse.json({ error: "International publications need a copyright line." }, { status: 400 })
    if (!(file instanceof File) || file.size === 0) return NextResponse.json({ error: "Choose a PDF file to upload." }, { status: 400 })
    if (file.size > MAX_BYTES) return NextResponse.json({ error: "That file is larger than 50 MB." }, { status: 400 })

    const bytes = Buffer.from(await file.arrayBuffer())
    if (bytes.subarray(0, 5).toString() !== "%PDF-") {
      return NextResponse.json({ error: "That file isn’t a PDF. Only PDF files can be uploaded." }, { status: 400 })
    }

    const dir = slugify(type)
    const base = slugify(file.name.replace(/\.pdf$/i, "")) || "file"
    const fileName = `${Date.now()}-${base}.pdf`
    await mkdir(join(process.cwd(), "public", "content", dir), { recursive: true })
    await writeFile(join(process.cwd(), "public", "content", dir, fileName), bytes)

    const courseId = get("courseId")
    const item = await prisma.contentItem.create({
      data: {
        title,
        description: get("description") || null,
        type,
        gradeLevel: get("gradeLevel") || null,
        publicationType,
        filePath: `${dir}/${fileName}`,
        isbn: get("isbn") || null,
        copyright: get("copyright") || null,
        courseId: courseId || null,
      },
    })
    return NextResponse.json(item, { status: 201 })
  } catch (error) {
    console.error("Error creating content:", error)
    return NextResponse.json({ error: "The upload failed on our side. Please try again." }, { status: 500 })
  }
}
