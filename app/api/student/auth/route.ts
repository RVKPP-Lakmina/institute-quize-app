import { type NextRequest, NextResponse } from "next/server"
import { StudentModel } from "../../../../lib/models/student"

export async function POST(request: NextRequest) {
  try {
    const { whatsappNumber, paperId } = await request.json()

    if (!whatsappNumber || !paperId) {
      return NextResponse.json({ error: "WhatsApp number and paper ID are required" }, { status: 400 })
    }

    // Validate WhatsApp number format (basic validation)
    const phoneRegex = /^\+?[1-9]\d{1,14}$/
    if (!phoneRegex.test(whatsappNumber.replace(/\s+/g, ""))) {
      return NextResponse.json({ error: "Invalid WhatsApp number format" }, { status: 400 })
    }

    // Check if student session exists or create new one
    const session = await StudentModel.getOrCreateSession(paperId, whatsappNumber)

    if (!session) {
      return NextResponse.json({ error: "Failed to create student session" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      sessionId: session.sessionId,
      whatsappNumber: session.whatsappNumber,
      paperId: session.paperId,
      status: session.status,
    })
  } catch (error) {
    console.error("Student auth error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
