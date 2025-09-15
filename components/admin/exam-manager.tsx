"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Button } from "../ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card"
import { Input } from "../ui/input"
import { Label } from "../ui/label"
import { Textarea } from "../ui/textarea"
import { Badge } from "../ui/badge"
import { Alert, AlertDescription } from "../ui/alert"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs"
import { Plus, Edit, Trash2, Play, Pause, Square, Calendar, Clock, FileText, Settings, Save, X } from "lucide-react"
import type { ExamConfig } from "../../lib/models/types"
import { wsClient } from "../../lib/websocket/client"

interface ExamManagerProps {
  adminId: string
  onDataChange: () => void
}

export function ExamManager({ adminId, onDataChange }: ExamManagerProps) {
  const [exams, setExams] = useState<ExamConfig[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedExam, setSelectedExam] = useState<ExamConfig | null>(null)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

  useEffect(() => {
    loadExams()
  }, [])

  const loadExams = async () => {
    try {
      const response = await fetch("/api/admin/exams")
      if (response.ok) {
        const data = await response.json()
        setExams(data)
      }
    } catch (error) {
      console.error("Error loading exams:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleStartExam = async (paperId: string) => {
    try {
      wsClient.startExam(paperId, adminId)
      await loadExams()
      onDataChange()
    } catch (error) {
      console.error("Error starting exam:", error)
    }
  }

  const handlePauseExam = async (paperId: string) => {
    try {
      wsClient.pauseExam(paperId, adminId)
      await loadExams()
      onDataChange()
    } catch (error) {
      console.error("Error pausing exam:", error)
    }
  }

  const handleStopExam = async (paperId: string) => {
    try {
      wsClient.stopExam(paperId, adminId)
      await loadExams()
      onDataChange()
    } catch (error) {
      console.error("Error stopping exam:", error)
    }
  }

  const handleDeleteExam = async (paperId: string) => {
    if (!confirm("Are you sure you want to delete this exam? This action cannot be undone.")) {
      return
    }

    try {
      const response = await fetch(`/api/admin/exams/${paperId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        await loadExams()
        onDataChange()
      }
    } catch (error) {
      console.error("Error deleting exam:", error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "draft":
        return "bg-gray-100 text-gray-800"
      case "scheduled":
        return "bg-blue-100 text-blue-800"
      case "in_progress":
        return "bg-green-100 text-green-800"
      case "paused":
        return "bg-yellow-100 text-yellow-800"
      case "completed":
        return "bg-slate-100 text-slate-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const canStartExam = (exam: ExamConfig) => {
    const examDate = new Date(`${exam.examDate}T${exam.examTime}`)
    const now = new Date()
    const examEndTime = new Date(examDate.getTime() + 24 * 60 * 60 * 1000)

    return exam.status === "scheduled" && now >= examDate && now <= examEndTime
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600 mx-auto mb-4"></div>
            <p className="text-slate-600">Loading exams...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Exam Management</h2>
          <p className="text-slate-600">Create, configure, and manage your exams</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create New Exam
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Exam</DialogTitle>
              <DialogDescription>Set up a new exam with questions and configuration</DialogDescription>
            </DialogHeader>
            <ExamForm
              adminId={adminId}
              onSuccess={() => {
                setIsCreateDialogOpen(false)
                loadExams()
                onDataChange()
              }}
              onCancel={() => setIsCreateDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Exams List */}
      <div className="grid gap-6">
        {exams.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center h-64">
              <FileText className="w-16 h-16 text-slate-400 mb-4" />
              <h3 className="text-lg font-medium text-slate-800 mb-2">No exams created yet</h3>
              <p className="text-slate-600 text-center mb-4">Create your first exam to start managing quiz sessions</p>
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create First Exam
              </Button>
            </CardContent>
          </Card>
        ) : (
          exams.map((exam) => (
            <Card key={exam.paperId}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <CardTitle className="text-lg">{exam.title}</CardTitle>
                      <Badge className={getStatusColor(exam.status)}>{exam.status}</Badge>
                    </div>
                    <CardDescription className="text-base">{exam.description}</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedExam(exam)
                        setIsEditDialogOpen(true)
                      }}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDeleteExam(exam.paperId)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Calendar className="w-4 h-4" />
                    <span>
                      {exam.examDate} at {exam.examTime}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Clock className="w-4 h-4" />
                    <span>{exam.duration} minutes</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <FileText className="w-4 h-4" />
                    <span>{exam.questions.length} questions</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-sm text-slate-500">
                    Created {formatDate(exam.createdAt)} • Updated {formatDate(exam.updatedAt)}
                  </div>
                  <div className="flex gap-2">
                    {exam.status === "scheduled" && canStartExam(exam) && (
                      <Button size="sm" onClick={() => handleStartExam(exam.paperId)}>
                        <Play className="w-4 h-4 mr-2" />
                        Start Exam
                      </Button>
                    )}
                    {exam.status === "in_progress" && (
                      <>
                        <Button size="sm" variant="outline" onClick={() => handlePauseExam(exam.paperId)}>
                          <Pause className="w-4 h-4 mr-2" />
                          Pause
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleStopExam(exam.paperId)}>
                          <Square className="w-4 h-4 mr-2" />
                          Stop
                        </Button>
                      </>
                    )}
                    {exam.status === "paused" && (
                      <Button size="sm" onClick={() => handleStartExam(exam.paperId)}>
                        <Play className="w-4 h-4 mr-2" />
                        Resume
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Exam</DialogTitle>
            <DialogDescription>Update exam configuration and settings</DialogDescription>
          </DialogHeader>
          {selectedExam && (
            <ExamForm
              adminId={adminId}
              exam={selectedExam}
              onSuccess={() => {
                setIsEditDialogOpen(false)
                setSelectedExam(null)
                loadExams()
                onDataChange()
              }}
              onCancel={() => {
                setIsEditDialogOpen(false)
                setSelectedExam(null)
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// Exam Form Component
interface ExamFormProps {
  adminId: string
  exam?: ExamConfig
  onSuccess: () => void
  onCancel: () => void
}

function ExamForm({ adminId, exam, onSuccess, onCancel }: ExamFormProps) {
  const [formData, setFormData] = useState({
    title: exam?.title || "",
    description: exam?.description || "",
    examDate: exam?.examDate || "",
    examTime: exam?.examTime || "",
    duration: exam?.duration || 120,
    totalQuestions: exam?.questions.length || 50,
  })
  const [answerKey, setAnswerKey] = useState<Record<string, string>>(exam?.answerKey || {})
  const [pdfFile, setPdfFile] = useState<File | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsSubmitting(true)

    try {
      // Validate answer key
      const requiredAnswers = Array.from({ length: formData.totalQuestions }, (_, i) => (i + 1).toString())
      const missingAnswers = requiredAnswers.filter((q) => !answerKey[q])

      if (missingAnswers.length > 0) {
        setError(`Please provide answers for questions: ${missingAnswers.join(", ")}`)
        setIsSubmitting(false)
        return
      }

      const examData = {
        ...formData,
        paperId: exam?.paperId || `paper_${Date.now()}`,
        answerKey,
        adminId,
        questions: Array.from({ length: formData.totalQuestions }, (_, i) => ({
          id: i + 1,
          type: "multiple_choice" as const,
          question: `Question ${i + 1}`,
          options: {
            "1": "Option 1",
            "2": "Option 2",
            "3": "Option 3",
            "4": "Option 4",
            "5": "Option 5",
          },
          correctAnswer: answerKey[(i + 1).toString()],
          marks: 1,
          difficulty: "medium" as const,
        })),
      }

      const url = exam ? `/api/admin/exams/${exam.paperId}` : "/api/admin/exams"
      const method = exam ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(examData),
      })

      if (response.ok) {
        onSuccess()
      } else {
        const errorData = await response.json()
        setError(errorData.error || "Failed to save exam")
      }
    } catch (error) {
      console.error("Error saving exam:", error)
      setError("Network error. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleAnswerKeyChange = (questionId: string, answer: string) => {
    setAnswerKey((prev) => ({
      ...prev,
      [questionId]: answer,
    }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Tabs defaultValue="basic" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="basic">Basic Info</TabsTrigger>
          <TabsTrigger value="answers">Answer Key</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="basic" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="title">Exam Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label htmlFor="duration">Duration (minutes)</Label>
              <Input
                id="duration"
                type="number"
                min="1"
                max="300"
                value={formData.duration}
                onChange={(e) => setFormData((prev) => ({ ...prev, duration: Number.parseInt(e.target.value) }))}
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="examDate">Exam Date</Label>
              <Input
                id="examDate"
                type="date"
                value={formData.examDate}
                onChange={(e) => setFormData((prev) => ({ ...prev, examDate: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label htmlFor="examTime">Exam Time</Label>
              <Input
                id="examTime"
                type="time"
                value={formData.examTime}
                onChange={(e) => setFormData((prev) => ({ ...prev, examTime: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label htmlFor="totalQuestions">Total Questions</Label>
              <Input
                id="totalQuestions"
                type="number"
                min="1"
                max="100"
                value={formData.totalQuestions}
                onChange={(e) => setFormData((prev) => ({ ...prev, totalQuestions: Number.parseInt(e.target.value) }))}
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="pdf">Question Paper (PDF)</Label>
            <Input id="pdf" type="file" accept=".pdf" onChange={(e) => setPdfFile(e.target.files?.[0] || null)} />
            <p className="text-xs text-slate-500 mt-1">Upload a PDF file containing the questions</p>
          </div>
        </TabsContent>

        <TabsContent value="answers" className="space-y-4">
          <div className="mb-4">
            <h3 className="text-lg font-medium">Answer Key</h3>
            <p className="text-sm text-slate-600">Set the correct answers for each question (1-5)</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 lg:grid-cols-10 gap-4 max-h-96 overflow-y-auto">
            {Array.from({ length: formData.totalQuestions }, (_, i) => {
              const questionId = (i + 1).toString()
              return (
                <div key={questionId} className="space-y-2">
                  <Label className="text-sm font-medium">Q{questionId}</Label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((option) => (
                      <Button
                        key={option}
                        type="button"
                        variant={answerKey[questionId] === option.toString() ? "default" : "outline"}
                        size="sm"
                        className="w-8 h-8 p-0"
                        onClick={() => handleAnswerKeyChange(questionId, option.toString())}
                      >
                        {option}
                      </Button>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Alert>
            <Settings className="h-4 w-4" />
            <AlertDescription>
              Additional exam settings like shuffle questions, time warnings, and passing score can be configured here
              in future updates.
            </AlertDescription>
          </Alert>
        </TabsContent>
      </Tabs>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>
          <X className="w-4 h-4 mr-2" />
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              {exam ? "Update Exam" : "Create Exam"}
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
