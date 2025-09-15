import { type NextRequest, NextResponse } from "next/server"
import { ExamModel } from "../../../../../../lib/models/exam"

export async function GET(request: NextRequest, { params }: { params: { paperId: string } }) {
  try {
    const { paperId } = params

    // Get exam configuration
    const exam = await ExamModel.getExam(paperId)

    if (!exam) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 })
    }

    // Return PDF URL
    return NextResponse.json({
      pdfUrl: exam.pdfUrl || `/papers/${paperId}.pdf`,
      examTitle: exam.title,
    })
  } catch (error) {
    console.error("Get PDF error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
