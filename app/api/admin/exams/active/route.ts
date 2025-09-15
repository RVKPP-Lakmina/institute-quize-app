import { type NextRequest, NextResponse } from "next/server"
import { ExamModel } from "../../../../../lib/models/exam"

export async function GET(request: NextRequest) {
  try {
    const exams = await ExamModel.getAllExams()
    const activeExams = exams.filter((exam) => exam.status === "in_progress" || exam.status === "paused")

    return NextResponse.json(activeExams)
  } catch (error) {
    console.error("Get active exams error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
