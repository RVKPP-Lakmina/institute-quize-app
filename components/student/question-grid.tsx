"use client"

import { useState } from "react"
import { Button } from "../ui/button"
import { cn } from "../../lib/utils"

interface Answer {
  questionId: string
  answer: string
  timestamp: string
  saved: boolean
}

interface QuestionGridProps {
  totalQuestions: number
  answers: Record<string, Answer>
  onAnswerChange: (questionId: string, answer: string) => void
  disabled: boolean
}

export function QuestionGrid({ totalQuestions, answers, onAnswerChange, disabled }: QuestionGridProps) {
  const [selectedQuestion, setSelectedQuestion] = useState<string | null>(null)

  const handleOptionSelect = (questionId: string, option: string) => {
    if (disabled) return
    onAnswerChange(questionId, option)
  }

  const getQuestionStatus = (questionId: string) => {
    const answer = answers[questionId]
    if (!answer) return "unanswered"
    if (!answer.saved) return "pending"
    return "saved"
  }

  const getQuestionButtonClass = (questionId: string) => {
    const status = getQuestionStatus(questionId)
    const isSelected = selectedQuestion === questionId

    return cn("w-8 h-8 text-sm font-medium rounded transition-all duration-200", {
      "bg-gray-100 text-gray-600 hover:bg-gray-200": status === "unanswered" && !isSelected,
      "bg-yellow-100 text-yellow-700 hover:bg-yellow-200": status === "pending" && !isSelected,
      "bg-green-100 text-green-700 hover:bg-green-200": status === "saved" && !isSelected,
      "bg-blue-600 text-white": isSelected,
      "opacity-50 cursor-not-allowed": disabled,
    })
  }

  const getOptionButtonClass = (questionId: string, option: string) => {
    const selectedAnswer = answers[questionId]?.answer
    const isSelected = selectedAnswer === option

    return cn("w-10 h-10 rounded-full border-2 font-semibold transition-all duration-200", {
      "border-gray-300 text-gray-600 hover:border-blue-400 hover:bg-blue-50": !isSelected && !disabled,
      "border-blue-600 bg-blue-600 text-white": isSelected,
      "opacity-50 cursor-not-allowed": disabled,
    })
  }

  // Generate questions in columns (5 columns x 10 rows)
  const renderQuestionColumns = () => {
    const columns = []
    const questionsPerColumn = Math.ceil(totalQuestions / 5)

    for (let col = 0; col < 5; col++) {
      const columnQuestions = []
      for (let row = 0; row < questionsPerColumn; row++) {
        const questionNum = col * questionsPerColumn + row + 1
        if (questionNum > totalQuestions) break

        const questionId = questionNum.toString()
        columnQuestions.push(
          <div key={questionId} className="flex items-center gap-3 mb-3">
            <Button
              variant="ghost"
              size="sm"
              className={getQuestionButtonClass(questionId)}
              onClick={() => setSelectedQuestion(questionId)}
              disabled={disabled}
            >
              {questionNum}
            </Button>

            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((option) => (
                <Button
                  key={option}
                  variant="ghost"
                  size="sm"
                  className={getOptionButtonClass(questionId, option.toString())}
                  onClick={() => handleOptionSelect(questionId, option.toString())}
                  disabled={disabled}
                >
                  {option}
                </Button>
              ))}
            </div>
          </div>,
        )
      }

      columns.push(
        <div key={col} className="flex flex-col">
          {columnQuestions}
        </div>,
      )
    }

    return columns
  }

  return (
    <div className="space-y-6">
      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-100 rounded"></div>
          <span className="text-gray-600">Unanswered</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-yellow-100 rounded"></div>
          <span className="text-gray-600">Saving...</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-100 rounded"></div>
          <span className="text-gray-600">Saved</span>
        </div>
      </div>

      {/* Question Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-6">
        {renderQuestionColumns()}
      </div>

      {/* Selected Question Details */}
      {selectedQuestion && (
        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h4 className="font-medium text-blue-900 mb-2">Question {selectedQuestion}</h4>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((option) => (
              <Button
                key={option}
                variant={answers[selectedQuestion]?.answer === option.toString() ? "default" : "outline"}
                size="sm"
                onClick={() => handleOptionSelect(selectedQuestion, option.toString())}
                disabled={disabled}
                className="w-12 h-12"
              >
                {option}
              </Button>
            ))}
          </div>
          {answers[selectedQuestion] && (
            <p className="text-xs text-blue-700 mt-2">
              Selected: Option {answers[selectedQuestion].answer}
              {answers[selectedQuestion].saved ? " ✓ Saved" : " ⏳ Saving..."}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
