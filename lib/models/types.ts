export interface StudentAnswer {
  answer: string
  rightAnswer: string
  isCorrect: boolean
  timestamp: string
  timeSpent: number
}

export interface StudentSession {
  startTime: string
  submitTime: string | null
  status: "waiting" | "in_progress" | "submitted" | "auto_submitted"
  totalQuestions: number
  answeredQuestions: number
  lastActivity: string
  ipAddress?: string
  userAgent?: string
  score?: number
  percentage?: number
  answers: Record<string, StudentAnswer>
}

export interface ExamConfig {
  _id?: string
  paperId: string
  title: string
  description: string
  examDate: string
  examTime: string
  duration: number // in minutes
  status: "draft" | "scheduled" | "in_progress" | "paused" | "completed" | "cancelled"
  createdAt: string
  updatedAt: string
  adminId: string
  settings: {
    shuffleQuestions: boolean
    shuffleOptions: boolean
    allowReview: boolean
    showResultsAfter: "immediately" | "exam_end" | "manual"
    maxStudents: number
    passingScore: number
    timeWarnings: number[] // minutes before end
  }
  questions: Question[]
  answerKey: Record<string, string>
  statistics: {
    totalStudents: number
    completedStudents: number
    averageScore: number
    averageTime: number
    questionWiseStats: Record<string, any>
  }
  pdfUrl?: string
}

export interface Question {
  id: number
  type: "multiple_choice"
  question: string
  questionImage?: string
  options: Record<string, string> // "1": "option text", "2": "option text", etc.
  correctAnswer: string
  explanation?: string
  marks: number
  difficulty: "easy" | "medium" | "hard"
  subject?: string
  timeLimit?: number
}

export interface ActiveExamSession {
  paperId: string
  status: "waiting" | "in_progress" | "paused" | "completed"
  startedAt: string | null
  pausedAt: string | null
  remainingTime: number // in seconds
  connectedStudents: number
  adminConnected: boolean
}

export interface StudentSocketSession {
  socketId: string
  connected: boolean
  lastPing: string
  currentQuestion: number
  warningsSent: string[]
}

export interface AdminLog {
  id?: string
  adminId: string
  action: string
  paperId?: string
  timestamp: string
  details: Record<string, any>
  ipAddress?: string
  userAgent?: string
}
