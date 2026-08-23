import { prisma } from "@/lib/db"
import { PublicationType } from "@/types/prisma"
import { ContentCard } from "@/components/content/ContentCard"
import { ResourceFilters } from "@/components/content/ResourceFilters"
type ContentType = "TrainingModule" | "Book" | "Workbook" | "LabManual"

const contentTypeMap: Record<string, ContentType> = {
  "training-modules": "TrainingModule" as ContentType,
  "books": "Book" as ContentType,
  "workbooks": "Workbook" as ContentType,
  "lab-manuals": "LabManual" as ContentType,
}

const contentTypeLabels: Record<string, string> = {
  TrainingModule: "Training Modules",
  Book: "Books",
  Workbook: "Workbooks",
  LabManual: "Laboratory Manuals",
}

interface PageProps {
  params: Promise<{ type: string }>
  searchParams: Promise<{ grade?: string; publication?: string; search?: string }>
}

export default async function ResourceTypePage({ params, searchParams }: PageProps) {
  const { type } = await params
  const { grade, publication, search } = await searchParams

  const contentType: ContentType | undefined = contentTypeMap[type]
  if (!contentType) {
    return <div>Invalid resource type</div>
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: any = {
    type: contentType,
  }


  if (grade && grade !== "all") {
    where.gradeLevel = grade
  }

  if (publication && publication !== "all") {
    where.publicationType = publication as PublicationType
  }

  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
    ]
  }

  let items
  let uniqueGrades: (string | null)[] = []
  
  try {
    items = await prisma.contentItem.findMany({
      where,
      orderBy: { createdAt: "desc" },
    })

    const gradeLevels = await prisma.contentItem.findMany({
      where: { type: contentType },
      select: { gradeLevel: true },
      distinct: ["gradeLevel"],
    })

    uniqueGrades = Array.from(
      new Set(gradeLevels.map((item: typeof gradeLevels[0]) => item.gradeLevel).filter(Boolean))
    ).sort() as (string | null)[]
  } catch (error) {
    console.error("Database error:", error)
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4">{contentTypeLabels[contentType] || contentType}</h1>
          <p className="text-muted-foreground">
            Browse and download {(contentTypeLabels[contentType] || contentType).toLowerCase()} for your educational needs.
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

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-4">{contentTypeLabels[contentType] || contentType}</h1>
        <p className="text-muted-foreground">
          Browse and download {(contentTypeLabels[contentType] || contentType).toLowerCase()} for your educational needs.
        </p>
      </div>

      <ResourceFilters
        uniqueGrades={uniqueGrades}
        currentGrade={grade}
        currentPublication={publication}
        currentSearch={search}
      />

      {items.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No items found. Try adjusting your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item: typeof items[0]) => (
            <ContentCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  )
}

