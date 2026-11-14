import { access } from "fs/promises"
import { join } from "path"
import type { Metadata } from "next"
import Link from "next/link"
import { Download } from "lucide-react"
import { prisma } from "@/lib/db"
import { cn } from "@/lib/utils"
import type { ContentType } from "@prisma/client"

export const metadata: Metadata = { title: "Library" }
export const dynamic = "force-dynamic"

const TYPES: { id: ContentType; label: string; plural: string }[] = [
  { id: "TrainingModule", label: "Training module", plural: "Training modules" },
  { id: "Book", label: "Book", plural: "Books" },
  { id: "Workbook", label: "Workbook", plural: "Workbooks" },
  { id: "LabManual", label: "Lab manual", plural: "Lab manuals" },
]

const PUBLICATION: Record<string, string> = {
  Local: "Local circulation",
  National: "National publication",
  International: "International publication",
}

export default async function LibraryPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type: raw } = await searchParams
  const type = TYPES.find((t) => t.id === raw)?.id ?? null
  const rows = await prisma.contentItem.findMany({
    where: type ? { type } : undefined,
    orderBy: { createdAt: "desc" },
    include: { course: { select: { title: true, slug: true, subject: { select: { slug: true } } } } },
  })
  // Only offer a download when the file is really there.
  const items = await Promise.all(
    rows.map(async (item) => ({
      ...item,
      hasFile: await access(join(process.cwd(), "public", "content", item.filePath)).then(() => true, () => false),
    }))
  )

  const filterClass = (on: boolean) =>
    cn(
      "inline-flex min-h-11 items-center border-b-4 px-1 text-lg no-underline",
      on ? "border-chalk-yellow font-bold text-chalk-yellow" : "border-transparent text-chalk hover:border-chalk-line"
    )

  return (
    <div className="mx-auto max-w-[90rem] px-4 pt-8 sm:px-8 lg:px-16">
      <h1 className="text-6xl sm:text-7xl">Library</h1>
      <p className="mt-4 max-w-[52ch] text-xl text-chalk-dim">
        Training modules, books, workbooks and laboratory manuals for teachers and learners. Download, print and share in class.
      </p>

      <nav aria-label="Filter by type" className="mt-8">
        <ul className="flex flex-wrap gap-x-7 gap-y-2">
          <li><Link href="/library" aria-current={!type ? "page" : undefined} className={filterClass(!type)}>Everything</Link></li>
          {TYPES.map((t) => (
            <li key={t.id}>
              <Link href={`/library?type=${t.id}`} aria-current={type === t.id ? "page" : undefined} className={filterClass(type === t.id)}>
                {t.plural}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="paper mt-8 px-5 py-6 sm:px-10 sm:py-8">
        {items.length === 0 ? (
          <p className="py-6 text-lg text-ink-dim">Nothing here yet. New materials are added by the teacher.</p>
        ) : (
          <ul>
            {items.map((item) => (
              <li key={item.id} className="grid gap-x-8 gap-y-2 border-b-2 border-[#dfe3dc] py-6 last:border-b-0 md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <h2 className="font-sans text-2xl font-bold">{item.title}</h2>
                  {item.description && <p className="mt-1 max-w-[65ch] text-lg text-ink-dim">{item.description}</p>}
                  <p className="mt-2 text-ink-dim">
                    {TYPES.find((t) => t.id === item.type)?.label}
                    {item.gradeLevel ? ` · Grade ${item.gradeLevel}` : ""}
                    {" · "}
                    {PUBLICATION[item.publicationType]}
                    {item.isbn && <> · ISBN <span className="tabular">{item.isbn}</span></>}
                    {item.copyright && <> · {item.copyright}</>}
                    {item.course && (
                      <>
                        {" · Used in "}
                        <Link href={`/learn/${item.course.subject.slug}/${item.course.slug}`}>{item.course.title}</Link>
                      </>
                    )}
                  </p>
                </div>
                {item.hasFile ? (
                  <a
                    href={`/api/content/download/${item.id}`}
                    className="inline-flex min-h-12 items-center gap-2 justify-self-start rounded-md bg-ink px-5 font-bold text-paper no-underline hover:bg-[#2c3d35]"
                  >
                    <Download aria-hidden className="size-5" /> Download PDF
                    <span className="sr-only">: {item.title}</span>
                  </a>
                ) : (
                  <p className="justify-self-start text-ink-dim">File coming soon</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
