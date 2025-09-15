import { type NextRequest, NextResponse } from "next/server"
import { ExamModel } from "../../../../../lib/models/exam"

export async function GET(request: NextRequest, { params }: { params: { paperId: string } }) {
  try {
    const { paperId } = params

    // Get exam configuration
    const exam = await ExamModel.getExam(paperId)

    if (!exam) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 })
    }

    // Return exam details for student
    return NextResponse.json({
      paperId: exam.paperId,
      title: exam.title,
      description: exam.description,
      duration: exam.duration,
      totalQuestions: exam.questions.length,
      status: exam.status,
      examDate: exam.examDate,
      examTime: exam.examTime,
      pdfUrl: exam.pdfUrl || `/papers/${paperId}.pdf`,
    })
  } catch (error) {
    console.error("Get exam details error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
