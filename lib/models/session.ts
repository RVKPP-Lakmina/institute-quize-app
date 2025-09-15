import { connectToRedis } from "../database/redis"
import type { ActiveExamSession, StudentSocketSession } from "./types"

export class SessionModel {
  static async setActiveExam(session: ActiveExamSession) {
    const redis = await connectToRedis()
    await redis.set("activeExam", JSON.stringify(session))
  }

  static async getActiveExam(): Promise<ActiveExamSession | null> {
    const redis = await connectToRedis()
    const data = await redis.get("activeExam")
    return data ? JSON.parse(data) : null
  }

  static async updateActiveExamTime(remainingTime: number) {
    const redis = await connectToRedis()
    const session = await this.getActiveExam()
    if (session) {
      session.remainingTime = remainingTime
      await redis.set("activeExam", JSON.stringify(session))
    }
  }

  static async setStudentSession(whatsappNumber: string, session: StudentSocketSession) {
    const redis = await connectToRedis()
    await redis.hSet("studentSessions", whatsappNumber, JSON.stringify(session))
  }

  static async getStudentSession(whatsappNumber: string): Promise<StudentSocketSession | null> {
    const redis = await connectToRedis()
    const data = await redis.hGet("studentSessions", whatsappNumber)
    return data ? JSON.parse(data) : null
  }

  static async removeStudentSession(whatsappNumber: string) {
    const redis = await connectToRedis()
    await redis.hDel("studentSessions", whatsappNumber)
  }

  static async getAllStudentSessions(): Promise<Record<string, StudentSocketSession>> {
    const redis = await connectToRedis()
    const data = await redis.hGetAll("studentSessions")
    const sessions: Record<string, StudentSocketSession> = {}

    for (const [key, value] of Object.entries(data)) {
      sessions[key] = JSON.parse(value)
    }

    return sessions
  }

  static async updateConnectedStudentsCount(count: number) {
    const redis = await connectToRedis()
    const session = await this.getActiveExam()
    if (session) {
      session.connectedStudents = count
      await redis.set("activeExam", JSON.stringify(session))
    }
  }

  static async clearActiveExam() {
    const redis = await connectToRedis()
    await redis.del("activeExam")
    await redis.del("studentSessions")
  }
}
