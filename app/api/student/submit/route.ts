import { type NextRequest, NextResponse } from "next/server"
import { StudentModel } from "../../../../lib/models/student"

export async function POST(request: NextRequest) {
  try {
    const { whatsappNumber, paperId, answers } = await request.json()

    if (!whatsappNumber || !paperId || !answers) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Submit exam
    const result = await StudentModel.submitExam(paperId, whatsappNumber, false)

    if (!result) {
      return NextResponse.json({ error: "Failed to submit exam" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      score: result.score,
      percentage: result.percentage,
      submittedAt: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Submit exam error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
