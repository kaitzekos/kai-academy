"use client"

import type { Game } from "@/types/prisma"
import { GameEngine, GameQuestion, GameConfig } from "./GameEngine"
import { useSession } from "next-auth/react"
import { useState } from "react"

interface GamePlayerProps {
  game: Game
}

// This is a placeholder - in a real implementation, you'd generate questions based on game config
function generateQuestions(game: Game): GameQuestion[] {
  const config = (game.config as any) || {}
  const gameType = game.gameType || "addition"
  const difficulty = config.difficulty || "easy"
  const count = config.questions || 10

  const questions: GameQuestion[] = []

  for (let i = 0; i < count; i++) {
    if (gameType === "addition") {
      const a = Math.floor(Math.random() * (difficulty === "easy" ? 20 : difficulty === "medium" ? 100 : 1000))
      const b = Math.floor(Math.random() * (difficulty === "easy" ? 20 : difficulty === "medium" ? 100 : 1000))
      const answer = a + b

      if (difficulty === "easy") {
        questions.push({
          id: `q${i}`,
          question: `What is ${a} + ${b}?`,
          correctAnswer: answer,
          type: "multiple-choice",
          options: [
            answer,
            answer + Math.floor(Math.random() * 10) + 1,
            answer - Math.floor(Math.random() * 10) - 1,
            answer + Math.floor(Math.random() * 20) + 10,
          ].sort(() => Math.random() - 0.5),
        })
      } else {
        questions.push({
          id: `q${i}`,
          question: `What is ${a} + ${b}?`,
          correctAnswer: answer,
          type: "input",
        })
      }
    } else if (gameType === "multiplication") {
      const a = Math.floor(Math.random() * (difficulty === "easy" ? 10 : difficulty === "medium" ? 12 : 20)) + 1
      const b = Math.floor(Math.random() * (difficulty === "easy" ? 10 : difficulty === "medium" ? 12 : 20)) + 1
      const answer = a * b

      questions.push({
        id: `q${i}`,
        question: `What is ${a} × ${b}?`,
        correctAnswer: answer,
        type: difficulty === "easy" ? "multiple-choice" : "input",
        options:
          difficulty === "easy"
            ? [
                answer,
                answer + Math.floor(Math.random() * 10) + 1,
                answer - Math.floor(Math.random() * 10) - 1,
                answer + Math.floor(Math.random() * 20) + 10,
              ].sort(() => Math.random() - 0.5)
            : undefined,
      })
    } else {
      // Default subtraction
      const a = Math.floor(Math.random() * (difficulty === "easy" ? 20 : difficulty === "medium" ? 100 : 1000))
      const b = Math.floor(Math.random() * (difficulty === "easy" ? a : difficulty === "medium" ? 100 : 1000))
      const answer = a - b

      questions.push({
        id: `q${i}`,
        question: `What is ${a} - ${b}?`,
        correctAnswer: answer,
        type: difficulty === "easy" ? "multiple-choice" : "input",
        options:
          difficulty === "easy"
            ? [
                answer,
                answer + Math.floor(Math.random() * 10) + 1,
                answer - Math.floor(Math.random() * 10) - 1,
                answer + Math.floor(Math.random() * 20) + 10,
              ].sort(() => Math.random() - 0.5)
            : undefined,
      })
    }
  }

  return questions
}

export function GamePlayer({ game }: GamePlayerProps) {
  const { data: session } = useSession()
  const [questions] = useState(() => generateQuestions(game))
  const config = (game.config as any) || {}

  const gameConfig: GameConfig = {
    difficulty: config.difficulty || "easy",
    timeLimit: config.timeLimit,
    questions: config.questions || 10,
  }

  const handleComplete = async (finalScore: number, timeSpent: number) => {
    if (session?.user) {
      try {
        await fetch("/api/games/sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            gameId: game.id,
            score: finalScore,
            timeSpent,
            completed: true,
          }),
        })
      } catch (error) {
        console.error("Failed to save game session:", error)
      }
    }
  }

  return (
    <GameEngine
      title={game.title}
      config={gameConfig}
      questions={questions}
      onComplete={handleComplete}
    />
  )
}

