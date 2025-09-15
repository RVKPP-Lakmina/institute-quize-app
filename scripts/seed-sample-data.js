// Sample data seeding script for development
import { ExamModel } from "../lib/models/exam.js"
import { AdminModel } from "../lib/models/admin.js"

async function seedSampleData() {
  try {
    console.log("Seeding sample exam data...")

    // Create sample exam
    const sampleExam = {
      paperId: "sample_exam_2024",
      title: "Sample Mathematics Quiz",
      description: "A sample quiz to test the system functionality",
      examDate: "2024-12-31",
      examTime: "10:00",
      duration: 60,
      status: "scheduled",
      questions: Array.from({ length: 20 }, (_, i) => ({
        id: i + 1,
        type: "multiple_choice",
        question: `Sample Question ${i + 1}`,
        options: {
          1: "Option A",
          2: "Option B",
          3: "Option C",
          4: "Option D",
          5: "Option E",
        },
        correctAnswer: ((i % 5) + 1).toString(),
        marks: 1,
        difficulty: "medium",
      })),
      answerKey: Object.fromEntries(
        Array.from({ length: 20 }, (_, i) => [(i + 1).toString(), ((i % 5) + 1).toString()]),
      ),
      adminId: "admin",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    await ExamModel.createExam(sampleExam)

    // Log admin action
    await AdminModel.logAction({
      adminId: "admin",
      action: "sample_data_seeded",
      details: { examCount: 1, questionCount: 20 },
    })

    console.log("Sample data seeded successfully!")
    console.log("Sample exam ID:", sampleExam.paperId)
    console.log("Student access URL: /student?isStudent=1&paperId=" + sampleExam.paperId)
  } catch (error) {
    console.error("Error seeding sample data:", error)
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedSampleData()
}

export { seedSampleData }
