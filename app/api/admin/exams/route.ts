import { type NextRequest, NextResponse } from "next/server"
import { ExamModel } from "../../../../lib/models/exam"
import { AdminModel } from "../../../../lib/models/admin"

export async function GET(request: NextRequest) {
  try {
    const exams = await ExamModel.getAllExams()
    return NextResponse.json(exams)
  } catch (error) {
    console.error("Get exams error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const examData = await request.json()

    if (!examData.title || !examData.examDate || !examData.examTime || !examData.duration) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Set initial status
    examData.status = "scheduled"

    const examId = await ExamModel.createExam(examData)

    // Log admin action
    await AdminModel.logAction({
      adminId: examData.adminId,
      action: "exam_created",
      paperId: examData.paperId,
      details: {
        title: examData.title,
        duration: examData.duration,
        totalQuestions: examData.questions.length,
      },
      ipAddress: request.ip,
      userAgent: request.headers.get("user-agent"),
    })

    return NextResponse.json({ success: true, examId })
  } catch (error) {
    console.error("Create exam error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
