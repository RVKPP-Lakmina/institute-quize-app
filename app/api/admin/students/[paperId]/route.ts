import { type NextRequest, NextResponse } from "next/server"
import { StudentModel } from "../../../../../lib/models/student"
import { ExamModel } from "../../../../../lib/models/exam"

export async function GET(request: NextRequest, { params }: { params: { paperId: string } }) {
  try {
    const { paperId } = params

    // Verify exam exists
    const exam = await ExamModel.getExam(paperId)
    if (!exam) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 })
    }

    // Get all student sessions for this exam
    const studentSessions = await StudentModel.getAllStudentSessions(paperId)

    const students = Object.values(studentSessions).map((session) => ({
      whatsappNumber: session.whatsappNumber,
      status: session.status,
      joinedAt: session.joinedAt,
      lastActivity: session.lastActivity,
      answeredQuestions: Object.keys(session.answers || {}).length,
      totalQuestions: exam.questions.length,
      score: session.score,
      percentage: session.percentage,
      submittedAt: session.submittedAt,
      timeSpent: session.timeSpent,
    }))

    return NextResponse.json({
      paperId,
      examTitle: exam.title,
      totalStudents: students.length,
      students,
    })
  } catch (error) {
    console.error("Get students error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
