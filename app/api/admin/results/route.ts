import { type NextRequest, NextResponse } from "next/server"
import { ExamModel } from "../../../../lib/models/exam"
import { StudentModel } from "../../../../lib/models/student"

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url)
    const paperId = url.searchParams.get("paperId")

    if (paperId) {
      // Get results for specific exam
      const exam = await ExamModel.getExam(paperId)
      if (!exam) {
        return NextResponse.json({ error: "Exam not found" }, { status: 404 })
      }

      const studentSessions = await StudentModel.getAllStudentSessions(paperId)
      const results = Object.values(studentSessions)
        .filter((session) => session.status === "completed")
        .map((session) => ({
          whatsappNumber: session.whatsappNumber,
          score: session.score || 0,
          totalQuestions: exam.questions.length,
          percentage: session.percentage || 0,
          submittedAt: session.submittedAt,
          timeSpent: session.timeSpent || 0,
          answers: session.answers,
        }))

      return NextResponse.json({
        examTitle: exam.title,
        paperId: exam.paperId,
        totalStudents: Object.keys(studentSessions).length,
        completedStudents: results.length,
        results,
      })
    } else {
      // Get all exam results summary
      const exams = await ExamModel.getAllExams()
      const resultsSummary = []

      for (const exam of exams) {
        const studentSessions = await StudentModel.getAllStudentSessions(exam.paperId)
        const completedCount = Object.values(studentSessions).filter((s) => s.status === "completed").length

        resultsSummary.push({
          paperId: exam.paperId,
          title: exam.title,
          status: exam.status,
          totalStudents: Object.keys(studentSessions).length,
          completedStudents: completedCount,
          examDate: exam.examDate,
          createdAt: exam.createdAt,
        })
      }

      return NextResponse.json(resultsSummary)
    }
  } catch (error) {
    console.error("Get results error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
