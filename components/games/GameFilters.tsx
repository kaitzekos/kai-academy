"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { useState } from "react"

const gradeLevels = ["K", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"]

interface GameFiltersProps {
  currentGrade?: string
  currentSearch?: string
}

export function GameFilters({ currentGrade, currentSearch }: GameFiltersProps) {
  const router = useRouter()
  const [search, setSearch] = useState(currentSearch || "")
  const [grade, setGrade] = useState(currentGrade || "all")

  const handleFilter = () => {
    const params = new URLSearchParams()
    if (search) params.set("search", search)
    if (grade && grade !== "all") params.set("grade", grade)
    router.push(`?${params.toString()}`)
  }

  return (
    <div className="mb-8 space-y-4 md:flex md:gap-4 md:space-y-0">
      <div className="flex-1">
        <Label htmlFor="search">Search Games</Label>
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
            {gradeLevels.map((g) => (
              <SelectItem key={g} value={g}>
                Grade {g}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-end">
        <Button onClick={handleFilter}>Filter</Button>
      </div>
    </div>
  )
}

