import { type NextRequest, NextResponse } from "next/server"
import { ExamModel } from "../../../../../lib/models/exam"
import { AdminModel } from "../../../../../lib/models/admin"

export async function PUT(request: NextRequest, { params }: { params: { paperId: string } }) {
  try {
    const { paperId } = params
    const examData = await request.json()

    await ExamModel.updateExam(paperId, examData)

    // Log admin action
    await AdminModel.logAction({
      adminId: examData.adminId,
      action: "exam_updated",
      paperId,
      details: {
        title: examData.title,
        duration: examData.duration,
      },
      ipAddress: request.ip,
      userAgent: request.headers.get("user-agent"),
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Update exam error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { paperId: string } }) {
  try {
    const { paperId } = params

    await ExamModel.deleteExam(paperId)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delete exam error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
