"use client"

import { useEffect, useState, useCallback, useRef } from "react"
import { Button } from "../ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { Alert, AlertDescription } from "../ui/alert"
import { Badge } from "../ui/badge"
import { Progress } from "../ui/progress"
import { Clock, FileText, CheckCircle, AlertTriangle, Wifi, WifiOff, LogOut, Send } from "lucide-react"
import { wsClient } from "../../lib/websocket/client"
import { QuestionGrid } from "./question-grid"
import { ExamTimer } from "./exam-timer"
import { PDFViewer } from "./pdf-viewer"

interface StudentQuizInterfaceProps {
  whatsappNumber: string
  paperId: string
  onLogout: () => void
}

interface ExamState {
  status: "waiting" | "in_progress" | "paused" | "completed"
  remainingTime: number
  examTitle: string
  totalQuestions: number
  startedAt?: string
}

interface Answer {
  questionId: string
  answer: string
  timestamp: string
  saved: boolean
}

export function StudentQuizInterface({ whatsappNumber, paperId, onLogout }: StudentQuizInterfaceProps) {
  const [examState, setExamState] = useState<ExamState>({
    status: "waiting",
    remainingTime: 0,
    examTitle: "Loading...",
    totalQuestions: 50,
  })

  const [answers, setAnswers] = useState<Record<string, Answer>>({})
  const [isConnected, setIsConnected] = useState(false)
  const [connectionError, setConnectionError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [lastSaved, setLastSaved] = useState<string>("")

  const heartbeatInterval = useRef<NodeJS.Timeout>()
  const timeSyncInterval = useRef<NodeJS.Timeout>()

  // Initialize WebSocket connection
  useEffect(() => {
    const socket = wsClient.connect()

    // Setup event listeners
    wsClient.onStudentJoined((data) => {
      console.log("Student joined:", data)
      setExamState((prev) => ({
        ...prev,
        status: data.examStatus,
        remainingTime: data.remainingTime,
        examTitle: data.examTitle,
        totalQuestions: data.totalQuestions,
      }))
      setIsConnected(true)
      setConnectionError("")
    })

    wsClient.onExamStarted((data) => {
      console.log("Exam started:", data)
      setExamState((prev) => ({
        ...prev,
        status: "in_progress",
        remainingTime: data.duration,
        startedAt: data.serverTime,
      }))
    })

    wsClient.onExamPaused((data) => {
      console.log("Exam paused:", data)
      setExamState((prev) => ({
        ...prev,
        status: "paused",
        remainingTime: data.remainingTime,
      }))
    })

    wsClient.onExamEnded((data) => {
      console.log("Exam ended:", data)
      setExamState((prev) => ({
        ...prev,
        status: "completed",
      }))

      if (data.reason === "time_expired") {
        alert("Time's up! Your exam has been automatically submitted.")
      }
    })

    wsClient.onTimeUpdate((data) => {
      setExamState((prev) => ({
        ...prev,
        remainingTime: data.remainingTime,
      }))
    })

    wsClient.onExamWarning((data) => {
      if (data.type === "time_warning") {
        // Show warning notification
        const notification = new Notification("Quiz Time Warning", {
          body: data.message,
          icon: "/favicon.ico",
        })
        setTimeout(() => notification.close(), 5000)
      }
    })

    wsClient.onAnswerSaved((data) => {
      console.log("Answer saved:", data)
      setAnswers((prev) => ({
        ...prev,
        [data.questionId]: {
          ...prev[data.questionId],
          saved: true,
          timestamp: data.timestamp,
        },
      }))
      setLastSaved(new Date().toLocaleTimeString())
    })

    wsClient.onTimeSyncResponse((data) => {
      setExamState((prev) => ({
        ...prev,
        status: data.examStatus,
        remainingTime: data.remainingTime,
      }))
    })

    wsClient.onError((data) => {
      console.error("WebSocket error:", data)
      setConnectionError(data.message)
      setIsConnected(false)
    })

    // Join as student
    wsClient.joinAsStudent(whatsappNumber, paperId)

    // Setup heartbeat
    heartbeatInterval.current = setInterval(() => {
      if (wsClient.isConnected()) {
        wsClient.sendHeartbeat(whatsappNumber)
      }
    }, 30000) // Every 30 seconds

    // Setup time sync
    timeSyncInterval.current = setInterval(() => {
      if (wsClient.isConnected()) {
        wsClient.requestTimeSync(whatsappNumber)
      }
    }, 60000) // Every minute

    // Request notification permission
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission()
    }

    return () => {
      if (heartbeatInterval.current) {
        clearInterval(heartbeatInterval.current)
      }
      if (timeSyncInterval.current) {
        clearInterval(timeSyncInterval.current)
      }
      wsClient.disconnect()
    }
  }, [whatsappNumber, paperId])

  const handleAnswerChange = useCallback(
    (questionId: string, answer: string) => {
      const startTime = Date.now()

      setAnswers((prev) => {
        const previousAnswer = prev[questionId]
        const timeSpent = previousAnswer
          ? Date.now() - new Date(previousAnswer.timestamp).getTime()
          : Math.floor(Math.random() * 30000) + 10000 // Random time for first answer

        const newAnswer: Answer = {
          questionId,
          answer,
          timestamp: new Date().toISOString(),
          saved: false,
        }

        // Save to server
        if (wsClient.isConnected() && examState.status === "in_progress") {
          wsClient.saveAnswer(whatsappNumber, paperId, questionId, answer, Math.floor(timeSpent / 1000))
        }

        return {
          ...prev,
          [questionId]: newAnswer,
        }
      })
    },
    [whatsappNumber, paperId, examState.status],
  )

  const handleSubmitExam = useCallback(async () => {
    if (isSubmitting) return

    const answeredCount = Object.keys(answers).length
    if (answeredCount < examState.totalQuestions) {
      const confirmSubmit = confirm(
        `You have answered ${answeredCount} out of ${examState.totalQuestions} questions. ` +
          "Are you sure you want to submit?",
      )
      if (!confirmSubmit) return
    }

    setIsSubmitting(true)

    try {
      // Submit via API
      const response = await fetch("/api/student/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          whatsappNumber,
          paperId,
          answers: Object.fromEntries(Object.entries(answers).map(([qId, ans]) => [qId, ans.answer])),
        }),
      })

      if (response.ok) {
        const result = await response.json()
        alert(`Exam submitted successfully! Score: ${result.score}/${examState.totalQuestions} (${result.percentage}%)`)
        setExamState((prev) => ({ ...prev, status: "completed" }))
      } else {
        throw new Error("Submission failed")
      }
    } catch (error) {
      console.error("Submission error:", error)
      alert("Failed to submit exam. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }, [answers, examState.totalQuestions, whatsappNumber, paperId, isSubmitting])

  const getStatusColor = () => {
    switch (examState.status) {
      case "waiting":
        return "bg-yellow-100 text-yellow-800"
      case "in_progress":
        return "bg-green-100 text-green-800"
      case "paused":
        return "bg-orange-100 text-orange-800"
      case "completed":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusText = () => {
    switch (examState.status) {
      case "waiting":
        return "Waiting for exam to start"
      case "in_progress":
        return "Exam in progress"
      case "paused":
        return "Exam paused"
      case "completed":
        return "Exam completed"
      default:
        return "Unknown status"
    }
  }

  const answeredCount = Object.keys(answers).length
  const progress = (answeredCount / examState.totalQuestions) * 100

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <FileText className="w-6 h-6 text-blue-600" />
                <h1 className="text-xl font-bold text-gray-800">{examState.examTitle}</h1>
              </div>
              <Badge className={getStatusColor()}>{getStatusText()}</Badge>
            </div>

            <div className="flex items-center gap-4">
              {/* Connection Status */}
              <div className="flex items-center gap-2">
                {isConnected ? (
                  <Wifi className="w-4 h-4 text-green-600" />
                ) : (
                  <WifiOff className="w-4 h-4 text-red-600" />
                )}
                <span className="text-sm text-gray-600">{isConnected ? "Connected" : "Disconnected"}</span>
              </div>

              {/* Timer */}
              {examState.status === "in_progress" && (
                <ExamTimer
                  remainingTime={examState.remainingTime}
                  onTimeUp={() => setExamState((prev) => ({ ...prev, status: "completed" }))}
                />
              )}

              {/* Logout */}
              <Button variant="outline" size="sm" onClick={onLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        {/* Connection Error */}
        {connectionError && (
          <Alert variant="destructive" className="mb-6">
            <AlertTriangle className="w-4 h-4" />
            <AlertDescription>{connectionError}</AlertDescription>
          </Alert>
        )}

        {/* Progress Bar */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">
                Progress: {answeredCount}/{examState.totalQuestions} questions
              </span>
              <span className="text-sm text-gray-500">{lastSaved && `Last saved: ${lastSaved}`}</span>
            </div>
            <Progress value={progress} className="h-2" />
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* PDF Viewer */}
          <div className="lg:col-span-2">
            <PDFViewer paperId={paperId} />
          </div>

          {/* Answer Sheet */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  Answer Sheet
                </CardTitle>
              </CardHeader>
              <CardContent>
                <QuestionGrid
                  totalQuestions={examState.totalQuestions}
                  answers={answers}
                  onAnswerChange={handleAnswerChange}
                  disabled={examState.status !== "in_progress"}
                />

                {/* Submit Button */}
                <div className="mt-6">
                  <Button
                    onClick={handleSubmitExam}
                    disabled={examState.status !== "in_progress" || isSubmitting || !isConnected}
                    className="w-full"
                    size="lg"
                  >
                    {isSubmitting ? (
                      <>
                        <Clock className="w-4 h-4 mr-2 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Submit Exam
                      </>
                    )}
                  </Button>

                  {examState.status !== "in_progress" && (
                    <p className="text-xs text-gray-500 mt-2 text-center">
                      {examState.status === "waiting" && "Exam hasn't started yet"}
                      {examState.status === "paused" && "Exam is paused"}
                      {examState.status === "completed" && "Exam has ended"}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
