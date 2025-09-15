import { connectToMongoDB } from "../database/mongodb"
import type { StudentSession } from "./types"

export class StudentModel {
  static async saveAnswer(
    paperId: string,
    whatsappNumber: string,
    questionId: string,
    answer: string,
    rightAnswer: string,
    timeSpent: number,
  ) {
    const db = await connectToMongoDB()
    const collection = db.collection("students")

    const updateData = {
      [`examSession.${whatsappNumber}.answers.${questionId}`]: {
        answer,
        rightAnswer,
        isCorrect: answer === rightAnswer,
        timestamp: new Date().toISOString(),
        timeSpent,
      },
      [`examSession.${whatsappNumber}.lastActivity`]: new Date().toISOString(),
      [`examSession.${whatsappNumber}.answeredQuestions`]: (await this.getAnsweredCount(paperId, whatsappNumber)) + 1,
    }

    await collection.updateOne({ paperId }, { $set: updateData }, { upsert: true })
  }

  static async initializeStudent(paperId: string, whatsappNumber: string, ipAddress?: string, userAgent?: string) {
    const db = await connectToMongoDB()
    const collection = db.collection("students")

    const studentSession: StudentSession = {
      startTime: new Date().toISOString(),
      submitTime: null,
      status: "waiting",
      totalQuestions: 50,
      answeredQuestions: 0,
      lastActivity: new Date().toISOString(),
      ipAddress,
      userAgent,
      answers: {},
    }

    await collection.updateOne(
      { paperId },
      {
        $set: {
          [`examSession.${whatsappNumber}`]: studentSession,
        },
      },
      { upsert: true },
    )
  }

  static async getStudentSession(paperId: string, whatsappNumber: string): Promise<StudentSession | null> {
    const db = await connectToMongoDB()
    const collection = db.collection("students")

    const result = await collection.findOne({ paperId })
    return result?.examSession?.[whatsappNumber] || null
  }

  static async submitExam(paperId: string, whatsappNumber: string, isAutoSubmit = false) {
    const db = await connectToMongoDB()
    const collection = db.collection("students")

    const session = await this.getStudentSession(paperId, whatsappNumber)
    if (!session) return

    // Calculate score
    const answers = session.answers
    const correctAnswers = Object.values(answers).filter((a) => a.isCorrect).length
    const score = correctAnswers
    const percentage = Math.round((correctAnswers / session.totalQuestions) * 100)

    await collection.updateOne(
      { paperId },
      {
        $set: {
          [`examSession.${whatsappNumber}.submitTime`]: new Date().toISOString(),
          [`examSession.${whatsappNumber}.status`]: isAutoSubmit ? "auto_submitted" : "submitted",
          [`examSession.${whatsappNumber}.score`]: score,
          [`examSession.${whatsappNumber}.percentage`]: percentage,
        },
      },
    )

    return { score, percentage }
  }

  static async getAnsweredCount(paperId: string, whatsappNumber: string): Promise<number> {
    const session = await this.getStudentSession(paperId, whatsappNumber)
    return session ? Object.keys(session.answers).length : 0
  }

  static async getAllStudentSessions(paperId: string) {
    const db = await connectToMongoDB()
    const collection = db.collection("students")

    const result = await collection.findOne({ paperId })
    return result?.examSession || {}
  }
}
