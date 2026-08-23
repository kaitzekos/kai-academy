import Link from "next/link"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { ContentItem, PublicationType } from "@/types/prisma"
import { Download } from "lucide-react"

interface ContentCardProps {
  item: ContentItem
}

const publicationTypeLabels: Record<PublicationType, string> = {
  Local: "Local Circulation",
  National: "National (ISBN)",
  International: "International (Copyright)",
}

export function ContentCard({ item }: ContentCardProps) {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg">{item.title}</CardTitle>
          <Badge variant="secondary">{publicationTypeLabels[item.publicationType]}</Badge>
        </div>
        {item.description && (
          <CardDescription className="line-clamp-3">{item.description}</CardDescription>
        )}
      </CardHeader>
      <CardContent className="flex-1">
        <div className="space-y-2 text-sm text-muted-foreground">
          {item.gradeLevel && (
            <p>
              <span className="font-medium">Grade Level:</span> {item.gradeLevel}
            </p>
          )}
          {item.isbn && (
            <p>
              <span className="font-medium">ISBN:</span> {item.isbn}
            </p>
          )}
          {item.copyright && (
            <p>
              <span className="font-medium">Copyright:</span> {item.copyright}
            </p>
          )}
        </div>
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full" variant="outline">
          <a href={`/api/content/download/${item.id}`} download>
            <Download className="mr-2 h-4 w-4" />
            Download
          </a>
        </Button>
      </CardFooter>
    </Card>
  )
}

