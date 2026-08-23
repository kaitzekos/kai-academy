"use client"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export interface GameConfig {
  difficulty: "easy" | "medium" | "hard"
  timeLimit?: number // in seconds
  questions: number
}

export interface GameQuestion {
  id: string
  question: string
  correctAnswer: number | string
  options?: (number | string)[]
  type: "multiple-choice" | "input"
}

export interface GameState {
  currentQuestion: number
  score: number
  timeRemaining?: number
  isComplete: boolean
  answers: Record<string, number | string>
}

interface GameEngineProps {
  title: string
  config: GameConfig
  questions: GameQuestion[]
  onComplete: (finalScore: number, timeSpent: number) => void
  onQuestionChange?: (questionIndex: number) => void
}

export function GameEngine({
  title,
  config,
  questions,
  onComplete,
  onQuestionChange,
}: GameEngineProps) {
  const [gameState, setGameState] = useState<GameState>({
    currentQuestion: 0,
    score: 0,
    timeRemaining: config.timeLimit,
    isComplete: false,
    answers: {},
  })

  const [selectedAnswer, setSelectedAnswer] = useState<number | string | null>(null)
  const [showFeedback, setShowFeedback] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [timeSpent, setTimeSpent] = useState(0)

  const currentQ = questions[gameState.currentQuestion]

  useEffect(() => {
    if (config.timeLimit && gameState.timeRemaining !== undefined && !gameState.isComplete) {
      const timer = setInterval(() => {
        setGameState((prev) => {
          if (prev.timeRemaining === undefined) return prev
          if (prev.timeRemaining <= 0) {
            handleComplete()
            return prev
          }
          return { ...prev, timeRemaining: prev.timeRemaining - 1 }
        })
        setTimeSpent((prev) => prev + 1)
      }, 1000)

      return () => clearInterval(timer)
    } else if (!config.timeLimit) {
      const timer = setInterval(() => {
        setTimeSpent((prev) => prev + 1)
      }, 1000)
      return () => clearInterval(timer)
    }
  }, [config.timeLimit, gameState.isComplete])

  const handleAnswer = useCallback(
    (answer: number | string) => {
      setSelectedAnswer(answer)
      const correct = answer === currentQ.correctAnswer
      setIsCorrect(correct)

      setGameState((prev) => ({
        ...prev,
        answers: { ...prev.answers, [currentQ.id]: answer },
        score: correct ? prev.score + 1 : prev.score,
      }))

      setShowFeedback(true)

      setTimeout(() => {
        setShowFeedback(false)
        setSelectedAnswer(null)

        if (gameState.currentQuestion < questions.length - 1) {
          setGameState((prev) => ({
            ...prev,
            currentQuestion: prev.currentQuestion + 1,
          }))
          onQuestionChange?.(gameState.currentQuestion + 1)
        } else {
          handleComplete()
        }
      }, 1500)
    },
    [currentQ, gameState.currentQuestion, questions.length, onQuestionChange]
  )

  const handleComplete = useCallback(() => {
    setGameState((prev) => ({ ...prev, isComplete: true }))
    onComplete(gameState.score, timeSpent)
  }, [gameState.score, timeSpent, onComplete])

  if (gameState.isComplete) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Game Complete!</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-primary">
              Score: {gameState.score} / {questions.length}
            </p>
            <p className="text-muted-foreground mt-2">
              Time: {Math.floor(timeSpent / 60)}:{(timeSpent % 60).toString().padStart(2, "0")}
            </p>
            <p className="text-lg mt-4">
              {gameState.score === questions.length
                ? "Perfect score! 🎉"
                : gameState.score >= questions.length * 0.7
                ? "Great job! 👍"
                : "Keep practicing! 💪"}
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>{title}</CardTitle>
          <div className="text-sm text-muted-foreground">
            Question {gameState.currentQuestion + 1} / {questions.length}
          </div>
        </div>
        {config.timeLimit && gameState.timeRemaining !== undefined && (
          <div className="text-sm">
            Time: {Math.floor(gameState.timeRemaining / 60)}:
            {(gameState.timeRemaining % 60).toString().padStart(2, "0")}
          </div>
        )}
        <div className="text-sm">
          Score: {gameState.score} / {questions.length}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-xl font-semibold">{currentQ.question}</div>

        {showFeedback && (
          <div
            className={`p-4 rounded-md ${
              isCorrect ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
            }`}
          >
            {isCorrect ? "✓ Correct!" : `✗ Incorrect. The correct answer is ${currentQ.correctAnswer}`}
          </div>
        )}

        {currentQ.type === "multiple-choice" && currentQ.options ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentQ.options.map((option, index) => (
              <Button
                key={index}
                variant={selectedAnswer === option ? (isCorrect ? "default" : "destructive") : "outline"}
                onClick={() => !showFeedback && handleAnswer(option)}
                disabled={showFeedback}
                className="h-auto py-4 text-lg"
              >
                {option}
              </Button>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            <input
              type="number"
              className="w-full px-4 py-2 border rounded-md text-lg"
              placeholder="Enter your answer"
              onChange={(e) => setSelectedAnswer(Number(e.target.value))}
              onKeyDown={(e) => {
                if (e.key === "Enter" && selectedAnswer !== null && !showFeedback) {
                  handleAnswer(selectedAnswer)
                }
              }}
              disabled={showFeedback}
            />
            <Button
              onClick={() => selectedAnswer !== null && !showFeedback && handleAnswer(selectedAnswer)}
              disabled={showFeedback || selectedAnswer === null}
              className="w-full"
            >
              Submit Answer
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

