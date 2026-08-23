"use client"

import { useState } from "react"
import type { ContentItem } from "@/types/prisma"

type ContentType = "TrainingModule" | "Book" | "Workbook" | "LabManual"
type PublicationType = "Local" | "National" | "International"

const ContentTypeValues = {
  TrainingModule: "TrainingModule" as ContentType,
  Book: "Book" as ContentType,
  Workbook: "Workbook" as ContentType,
  LabManual: "LabManual" as ContentType,
}

const PublicationTypeValues = {
  Local: "Local" as PublicationType,
  National: "National" as PublicationType,
  International: "International" as PublicationType,
}
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ContentCard } from "@/components/content/ContentCard"
import { Trash2, Plus } from "lucide-react"

interface ContentManagerProps {
  initialItems: ContentItem[]
}

export function ContentManager({ initialItems }: ContentManagerProps) {
  const [items, setItems] = useState(initialItems)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: ContentTypeValues.TrainingModule,
    gradeLevel: "",
    publicationType: PublicationTypeValues.Local,
    isbn: "",
    copyright: "",
    file: null as File | null,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const formDataToSend = new FormData()
    formDataToSend.append("title", formData.title)
    formDataToSend.append("description", formData.description)
    formDataToSend.append("type", formData.type)
    formDataToSend.append("gradeLevel", formData.gradeLevel)
    formDataToSend.append("publicationType", formData.publicationType)
    if (formData.isbn) formDataToSend.append("isbn", formData.isbn)
    if (formData.copyright) formDataToSend.append("copyright", formData.copyright)
    if (formData.file) formDataToSend.append("file", formData.file)

    try {
      const response = await fetch("/api/admin/content", {
        method: "POST",
        body: formDataToSend,
      })

      if (response.ok) {
        const newItem = await response.json()
        setItems([newItem, ...items])
        setShowForm(false)
        setFormData({
          title: "",
          description: "",
          type: ContentTypeValues.TrainingModule,
          gradeLevel: "",
          publicationType: PublicationTypeValues.Local,
          isbn: "",
          copyright: "",
          file: null,
        })
      }
    } catch (error) {
      console.error("Error creating content:", error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this item?")) return

    try {
      const response = await fetch(`/api/admin/content/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setItems(items.filter((item) => item.id !== id))
      }
    } catch (error) {
      console.error("Error deleting content:", error)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Content Items</h2>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Content
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Content</CardTitle>
            <CardDescription>Upload a new training module, book, workbook, or lab manual</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="type">Type</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value) => setFormData({ ...formData, type: value as ContentType })}
                  >
                    <SelectTrigger id="type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={ContentTypeValues.TrainingModule}>Training Module</SelectItem>
                      <SelectItem value={ContentTypeValues.Book}>Book</SelectItem>
                      <SelectItem value={ContentTypeValues.Workbook}>Workbook</SelectItem>
                      <SelectItem value={ContentTypeValues.LabManual}>Lab Manual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="gradeLevel">Grade Level</Label>
                  <Input
                    id="gradeLevel"
                    value={formData.gradeLevel}
                    onChange={(e) => setFormData({ ...formData, gradeLevel: e.target.value })}
                    placeholder="e.g., 1, 1-3, All"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="publicationType">Publication Type</Label>
                <Select
                  value={formData.publicationType}
                  onValueChange={(value) =>
                    setFormData({ ...formData, publicationType: value as PublicationType })
                  }
                >
                  <SelectTrigger id="publicationType">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={PublicationTypeValues.Local}>Local Circulation</SelectItem>
                    <SelectItem value={PublicationTypeValues.National}>National (ISBN)</SelectItem>
                    <SelectItem value={PublicationTypeValues.International}>International (Copyright)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.publicationType === PublicationTypeValues.National && (
                <div>
                  <Label htmlFor="isbn">ISBN</Label>
                  <Input
                    id="isbn"
                    value={formData.isbn}
                    onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                    required
                  />
                </div>
              )}

              {formData.publicationType === PublicationTypeValues.International && (
                <div>
                  <Label htmlFor="copyright">Copyright</Label>
                  <Input
                    id="copyright"
                    value={formData.copyright}
                    onChange={(e) => setFormData({ ...formData, copyright: e.target.value })}
                    required
                  />
                </div>
              )}

              <div>
                <Label htmlFor="file">File (PDF)</Label>
                <Input
                  id="file"
                  type="file"
                  accept=".pdf"
                  onChange={(e) =>
                    setFormData({ ...formData, file: e.target.files?.[0] || null })
                  }
                  required
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit">Upload Content</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => (
          <div key={item.id} className="relative">
            <ContentCard item={item} />
            <Button
              variant="destructive"
              size="icon"
              className="absolute top-2 right-2"
              onClick={() => handleDelete(item.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  )
}

