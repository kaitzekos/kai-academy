"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
type PublicationType = "Local" | "National" | "International"

const PublicationTypeValues = {
  Local: "Local" as PublicationType,
  National: "National" as PublicationType,
  International: "International" as PublicationType,
}
import { useState } from "react"

interface ResourceFiltersProps {
  uniqueGrades: (string | null)[]
  currentGrade?: string
  currentPublication?: string
  currentSearch?: string
}

export function ResourceFilters({
  uniqueGrades,
  currentGrade,
  currentPublication,
  currentSearch,
}: ResourceFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [search, setSearch] = useState(currentSearch || "")
  const [grade, setGrade] = useState(currentGrade || "all")
  const [publication, setPublication] = useState(currentPublication || "all")

  const handleFilter = () => {
    const params = new URLSearchParams()
    if (search) params.set("search", search)
    if (grade && grade !== "all") params.set("grade", grade)
    if (publication && publication !== "all") params.set("publication", publication)
    router.push(`?${params.toString()}`)
  }

  return (
    <div className="mb-8 space-y-4 md:flex md:gap-4 md:space-y-0">
      <div className="flex-1">
        <Label htmlFor="search">Search</Label>
        <Input
          id="search"
          placeholder="Search by title or description..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleFilter()}
        />
      </div>
      <div className="md:w-48">
        <Label htmlFor="grade">Grade Level</Label>
        <Select value={grade} onValueChange={setGrade}>
          <SelectTrigger id="grade">
            <SelectValue placeholder="All Grades" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Grades</SelectItem>
            {uniqueGrades.map((g) => (
              <SelectItem key={g || "all"} value={g || ""}>
                {g || "All"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="md:w-64">
        <Label htmlFor="publication">Publication Type</Label>
        <Select value={publication} onValueChange={setPublication}>
          <SelectTrigger id="publication">
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value={PublicationTypeValues.Local}>Local Circulation</SelectItem>
                    <SelectItem value={PublicationTypeValues.National}>National (ISBN)</SelectItem>
                    <SelectItem value={PublicationTypeValues.International}>International (Copyright)</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-end">
        <Button onClick={handleFilter}>Filter</Button>
      </div>
    </div>
  )
}

