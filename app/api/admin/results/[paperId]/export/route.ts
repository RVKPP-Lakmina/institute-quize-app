import { type NextRequest, NextResponse } from "next/server"
import { ExamModel } from "../../../../../../lib/models/exam"
import { StudentModel } from "../../../../../../lib/models/student"

export async function GET(request: NextRequest, { params }: { params: { paperId: string } }) {
  try {
    const { paperId } = params

    const exam = await ExamModel.getExam(paperId)
    if (!exam) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 })
    }

    const studentSessions = await StudentModel.getAllStudentSessions(paperId)
    const results = Object.values(studentSessions).filter((session) => session.status === "completed")

    // Generate CSV content
    const headers = [
      "WhatsApp Number",
      "Score",
      "Total Questions",
      "Percentage",
      "Submitted At",
      "Time Spent (minutes)",
      ...Array.from({ length: exam.questions.length }, (_, i) => `Q${i + 1}`),
    ]

    const csvRows = [
      headers.join(","),
      ...results.map((session) => {
        const answers = Array.from({ length: exam.questions.length }, (_, i) => {
          const questionId = (i + 1).toString()
          return session.answers?.[questionId] || ""
        })

        return [
          session.whatsappNumber,
          session.score || 0,
          exam.questions.length,
          session.percentage || 0,
          session.submittedAt || "",
          Math.round((session.timeSpent || 0) / 60),
          ...answers,
        ].join(",")
      }),
    ]

    const csvContent = csvRows.join("\n")

    return new NextResponse(csvContent, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="${exam.title}_results_${new Date().toISOString().split("T")[0]}.csv"`,
      },
    })
  } catch (error) {
    console.error("Export results error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
