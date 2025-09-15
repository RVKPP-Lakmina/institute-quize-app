import { connectToMongoDB } from "../database/mongodb"
import type { ExamConfig } from "./types"

export class ExamModel {
  static async createExam(examData: Omit<ExamConfig, "_id" | "createdAt" | "updatedAt">): Promise<string> {
    const db = await connectToMongoDB()
    const collection = db.collection("examConfigs")

    const exam: ExamConfig = {
      ...examData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      statistics: {
        totalStudents: 0,
        completedStudents: 0,
        averageScore: 0,
        averageTime: 0,
        questionWiseStats: {},
      },
    }

    const result = await collection.insertOne(exam)
    return result.insertedId.toString()
  }

  static async getExam(paperId: string): Promise<ExamConfig | null> {
    const db = await connectToMongoDB()
    const collection = db.collection("examConfigs")

    return await collection.findOne({ paperId })
  }

  static async updateExam(paperId: string, updates: Partial<ExamConfig>) {
    const db = await connectToMongoDB()
    const collection = db.collection("examConfigs")

    await collection.updateOne(
      { paperId },
      {
        $set: {
          ...updates,
          updatedAt: new Date().toISOString(),
        },
      },
    )
  }

  static async deleteExam(paperId: string) {
    const db = await connectToMongoDB()
    const collection = db.collection("examConfigs")

    await collection.deleteOne({ paperId })
  }

  static async getAllExams(): Promise<ExamConfig[]> {
    const db = await connectToMongoDB()
    const collection = db.collection("examConfigs")

    return await collection.find({}).sort({ createdAt: -1 }).toArray()
  }

  static async getActiveExam(): Promise<ExamConfig | null> {
    const db = await connectToMongoDB()
    const collection = db.collection("examConfigs")

    return await collection.findOne({
      status: { $in: ["in_progress", "paused"] },
    })
  }

  static async updateExamStatus(paperId: string, status: ExamConfig["status"]) {
    await this.updateExam(paperId, { status })
  }

  static async isExamDateValid(paperId: string): Promise<boolean> {
    const exam = await this.getExam(paperId)
    if (!exam) return false

    const examDateTime = new Date(`${exam.examDate}T${exam.examTime}`)
    const now = new Date()
    const examEndTime = new Date(examDateTime.getTime() + 24 * 60 * 60 * 1000) // 24 hours after exam date

    return now >= examDateTime && now <= examEndTime
  }
}
