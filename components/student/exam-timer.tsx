"use client"

import { useEffect, useState } from "react"
import { Clock, AlertTriangle } from "lucide-react"
import { cn } from "../../lib/utils"

interface ExamTimerProps {
  remainingTime: number // in seconds
  onTimeUp: () => void
}

export function ExamTimer({ remainingTime, onTimeUp }: ExamTimerProps) {
  const [timeLeft, setTimeLeft] = useState(remainingTime)

  useEffect(() => {
    setTimeLeft(remainingTime)
  }, [remainingTime])

  useEffect(() => {
    if (timeLeft <= 0) {
      onTimeUp()
      return
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          onTimeUp()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [timeLeft, onTimeUp])

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
    }
    return `${minutes}:${secs.toString().padStart(2, "0")}`
  }

  const getTimerColor = () => {
    if (timeLeft <= 300) return "text-red-600" // Last 5 minutes
    if (timeLeft <= 600) return "text-orange-600" // Last 10 minutes
    if (timeLeft <= 1800) return "text-yellow-600" // Last 30 minutes
    return "text-green-600"
  }

  const isUrgent = timeLeft <= 300 // Last 5 minutes

  return (
    <div
      className={cn("flex items-center gap-2 px-3 py-2 rounded-lg font-mono text-lg font-bold", "bg-white border-2", {
        "border-red-200 bg-red-50 animate-pulse": isUrgent,
        "border-gray-200": !isUrgent,
      })}
    >
      {isUrgent ? (
        <AlertTriangle className={cn("w-5 h-5", getTimerColor())} />
      ) : (
        <Clock className={cn("w-5 h-5", getTimerColor())} />
      )}
      <span className={getTimerColor()}>{formatTime(timeLeft)}</span>
    </div>
  )
}
