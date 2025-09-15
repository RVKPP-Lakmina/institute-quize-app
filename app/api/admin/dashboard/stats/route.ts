import { type NextRequest, NextResponse } from "next/server"
import { ExamModel } from "../../../../../lib/models/exam"
import { StudentModel } from "../../../../../lib/models/student"

export async function GET(request: NextRequest) {
  try {
    const exams = await ExamModel.getAllExams()

    const stats = {
      totalExams: exams.length,
      activeExams: exams.filter((exam) => exam.status === "in_progress" || exam.status === "paused").length,
      completedExams: exams.filter((exam) => exam.status === "completed").length,
      totalStudents: 0,
    }

    // Calculate total students across all exams
    for (const exam of exams) {
      const studentSessions = await StudentModel.getAllStudentSessions(exam.paperId)
      stats.totalStudents += Object.keys(studentSessions).length
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error("Dashboard stats error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
