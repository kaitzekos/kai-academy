"use client"

import { useState } from "react"
import type { Game } from "@/types/prisma"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Trash2, Plus } from "lucide-react"
import Link from "next/link"

interface GameManagerProps {
  initialGames: Game[]
}

export function GameManager({ initialGames }: GameManagerProps) {
  const [games, setGames] = useState(initialGames)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    gradeLevel: "1",
    gameType: "addition",
    difficulty: "easy",
    questions: "10",
    timeLimit: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const response = await fetch("/api/admin/games", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          config: {
            difficulty: formData.difficulty,
            questions: parseInt(formData.questions),
            timeLimit: formData.timeLimit ? parseInt(formData.timeLimit) : undefined,
          },
        }),
      })

      if (response.ok) {
        const newGame = await response.json()
        setGames([newGame, ...games])
        setShowForm(false)
        setFormData({
          title: "",
          description: "",
          gradeLevel: "1",
          gameType: "addition",
          difficulty: "easy",
          questions: "10",
          timeLimit: "",
        })
      }
    } catch (error) {
      console.error("Error creating game:", error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this game?")) return

    try {
      const response = await fetch(`/api/admin/games/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setGames(games.filter((game) => game.id !== id))
      }
    } catch (error) {
      console.error("Error deleting game:", error)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Games</h2>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Game
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Game</CardTitle>
            <CardDescription>Create a new math game</CardDescription>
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
                  <Label htmlFor="gradeLevel">Grade Level</Label>
                  <Select
                    value={formData.gradeLevel}
                    onValueChange={(value) => setFormData({ ...formData, gradeLevel: value })}
                  >
                    <SelectTrigger id="gradeLevel">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {["K", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"].map((g) => (
                        <SelectItem key={g} value={g}>
                          Grade {g}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="gameType">Game Type</Label>
                  <Select
                    value={formData.gameType}
                    onValueChange={(value) => setFormData({ ...formData, gameType: value })}
                  >
                    <SelectTrigger id="gameType">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="addition">Addition</SelectItem>
                      <SelectItem value="subtraction">Subtraction</SelectItem>
                      <SelectItem value="multiplication">Multiplication</SelectItem>
                      <SelectItem value="division">Division</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="difficulty">Difficulty</Label>
                  <Select
                    value={formData.difficulty}
                    onValueChange={(value) => setFormData({ ...formData, difficulty: value })}
                  >
                    <SelectTrigger id="difficulty">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="easy">Easy</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="hard">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="questions">Questions</Label>
                  <Input
                    id="questions"
                    type="number"
                    value={formData.questions}
                    onChange={(e) => setFormData({ ...formData, questions: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="timeLimit">Time Limit (seconds, optional)</Label>
                  <Input
                    id="timeLimit"
                    type="number"
                    value={formData.timeLimit}
                    onChange={(e) => setFormData({ ...formData, timeLimit: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <Button type="submit">Create Game</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {games.map((game) => (
          <Card key={game.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle>{game.title}</CardTitle>
                <Badge variant="secondary">Grade {game.gradeLevel}</Badge>
              </div>
              {game.description && (
                <CardDescription>{game.description}</CardDescription>
              )}
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm mb-4">
                <p>
                  <span className="font-medium">Type:</span> {game.gameType}
                </p>
                <p>
                  <span className="font-medium">Difficulty:</span>{" "}
                  {(game.config as any)?.difficulty || "easy"}
                </p>
              </div>
              <div className="flex gap-2">
                <Link href={`/games/${game.id}`} className="flex-1">
                  <Button variant="outline" className="w-full">
                    View
                  </Button>
                </Link>
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={() => handleDelete(game.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

