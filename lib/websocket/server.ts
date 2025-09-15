import { Server as SocketIOServer } from "socket.io"
import type { Server as HTTPServer } from "http"
import { StudentModel } from "../models/student"
import { ExamModel } from "../models/exam"
import { SessionModel } from "../models/session"
import { AdminModel } from "../models/admin"
import type { StudentSocketSession } from "../models/types"

export class WebSocketServer {
  private io: SocketIOServer
  private examTimer: NodeJS.Timeout | null = null

  constructor(server: HTTPServer) {
    this.io = new SocketIOServer(server, {
      cors: {
        origin: process.env.NODE_ENV === "production" ? false : ["http://localhost:3000"],
        methods: ["GET", "POST"],
      },
    })

    this.setupEventHandlers()
  }

  private setupEventHandlers() {
    this.io.on("connection", (socket) => {
      console.log(`Client connected: ${socket.id}`)

      // Student Events
      socket.on("student_join", async (data) => {
        await this.handleStudentJoin(socket, data)
      })

      socket.on("save_answer", async (data) => {
        await this.handleSaveAnswer(socket, data)
      })

      socket.on("request_time_sync", async (data) => {
        await this.handleTimeSync(socket, data)
      })

      socket.on("student_heartbeat", async (data) => {
        await this.handleStudentHeartbeat(socket, data)
      })

      // Admin Events
      socket.on("admin_join", async (data) => {
        await this.handleAdminJoin(socket, data)
      })

      socket.on("start_exam", async (data) => {
        await this.handleStartExam(socket, data)
      })

      socket.on("pause_exam", async (data) => {
        await this.handlePauseExam(socket, data)
      })

      socket.on("stop_exam", async (data) => {
        await this.handleStopExam(socket, data)
      })

      socket.on("get_live_stats", async (data) => {
        await this.handleGetLiveStats(socket, data)
      })

      // Disconnect Event
      socket.on("disconnect", async () => {
        await this.handleDisconnect(socket)
      })
    })
  }

  private async handleStudentJoin(socket: any, data: { whatsappNumber: string; paperId: string }) {
    try {
      const { whatsappNumber, paperId } = data

      // Validate exam exists and is accessible
      const exam = await ExamModel.getExam(paperId)
      if (!exam) {
        socket.emit("error", { message: "Exam not found" })
        return
      }

      // Check if exam date is valid
      const isDateValid = await ExamModel.isExamDateValid(paperId)
      if (!isDateValid) {
        socket.emit("error", { message: "Exam is not available on this date" })
        return
      }

      // Initialize student session in MongoDB
      await StudentModel.initializeStudent(
        paperId,
        whatsappNumber,
        socket.handshake.address,
        socket.handshake.headers["user-agent"],
      )

      // Create socket session in Redis
      const socketSession: StudentSocketSession = {
        socketId: socket.id,
        connected: true,
        lastPing: new Date().toISOString(),
        currentQuestion: 1,
        warningsSent: [],
      }

      await SessionModel.setStudentSession(whatsappNumber, socketSession)

      // Join student room
      socket.join(`student_${whatsappNumber}`)
      socket.join(`exam_${paperId}`)

      // Update connected students count
      const connectedStudents = await this.getConnectedStudentsCount(paperId)
      await SessionModel.updateConnectedStudentsCount(connectedStudents)

      // Get current exam status
      const activeExam = await SessionModel.getActiveExam()

      socket.emit("student_joined", {
        success: true,
        examStatus: activeExam?.status || "waiting",
        remainingTime: activeExam?.remainingTime || exam.duration * 60,
        examTitle: exam.title,
        totalQuestions: exam.questions.length,
      })

      // Notify admin of new student
      this.io.to("admin").emit("student_connected", {
        whatsappNumber,
        connectedStudents,
        timestamp: new Date().toISOString(),
      })

      console.log(`Student ${whatsappNumber} joined exam ${paperId}`)
    } catch (error) {
      console.error("Error in student_join:", error)
      socket.emit("error", { message: "Failed to join exam" })
    }
  }

  private async handleSaveAnswer(
    socket: any,
    data: {
      whatsappNumber: string
      paperId: string
      questionId: string
      answer: string
      timeSpent: number
    },
  ) {
    try {
      const { whatsappNumber, paperId, questionId, answer, timeSpent } = data

      // Get exam to find correct answer
      const exam = await ExamModel.getExam(paperId)
      if (!exam) {
        socket.emit("error", { message: "Exam not found" })
        return
      }

      const rightAnswer = exam.answerKey[questionId]
      if (!rightAnswer) {
        socket.emit("error", { message: "Question not found" })
        return
      }

      // Save answer to MongoDB
      await StudentModel.saveAnswer(paperId, whatsappNumber, questionId, answer, rightAnswer, timeSpent)

      // Update student's current question in Redis
      const studentSession = await SessionModel.getStudentSession(whatsappNumber)
      if (studentSession) {
        studentSession.currentQuestion = Math.max(studentSession.currentQuestion, Number.parseInt(questionId) + 1)
        studentSession.lastPing = new Date().toISOString()
        await SessionModel.setStudentSession(whatsappNumber, studentSession)
      }

      // Confirm answer saved
      socket.emit("answer_saved", {
        questionId,
        success: true,
        timestamp: new Date().toISOString(),
      })

      // Send live stats to admin
      const liveStats = await this.generateLiveStats(paperId)
      this.io.to("admin").emit("live_stats_update", liveStats)

      console.log(`Answer saved: Student ${whatsappNumber}, Question ${questionId}, Answer ${answer}`)
    } catch (error) {
      console.error("Error in save_answer:", error)
      socket.emit("error", { message: "Failed to save answer" })
    }
  }

  private async handleTimeSync(socket: any, data: { whatsappNumber: string; clientTime: string }) {
    try {
      const activeExam = await SessionModel.getActiveExam()

      socket.emit("time_sync_response", {
        serverTime: new Date().toISOString(),
        remainingTime: activeExam?.remainingTime || 0,
        examStatus: activeExam?.status || "waiting",
      })
    } catch (error) {
      console.error("Error in time_sync:", error)
    }
  }

  private async handleStudentHeartbeat(socket: any, data: { whatsappNumber: string }) {
    try {
      const { whatsappNumber } = data
      const studentSession = await SessionModel.getStudentSession(whatsappNumber)

      if (studentSession) {
        studentSession.lastPing = new Date().toISOString()
        await SessionModel.setStudentSession(whatsappNumber, studentSession)
      }
    } catch (error) {
      console.error("Error in student_heartbeat:", error)
    }
  }

  private async handleAdminJoin(socket: any, data: { adminId: string }) {
    try {
      socket.join("admin")

      // Update active exam admin status
      const activeExam = await SessionModel.getActiveExam()
      if (activeExam) {
        activeExam.adminConnected = true
        await SessionModel.setActiveExam(activeExam)
      }

      socket.emit("admin_joined", {
        success: true,
        timestamp: new Date().toISOString(),
      })

      console.log(`Admin ${data.adminId} connected`)
    } catch (error) {
      console.error("Error in admin_join:", error)
      socket.emit("error", { message: "Failed to join as admin" })
    }
  }

  private async handleStartExam(socket: any, data: { paperId: string; adminId: string }) {
    try {
      const { paperId, adminId } = data

      // Validate exam exists and date is valid
      const exam = await ExamModel.getExam(paperId)
      if (!exam) {
        socket.emit("error", { message: "Exam not found" })
        return
      }

      const isDateValid = await ExamModel.isExamDateValid(paperId)
      if (!isDateValid) {
        socket.emit("error", { message: "Cannot start exam - date is not valid" })
        return
      }

      // Update exam status
      await ExamModel.updateExamStatus(paperId, "in_progress")

      // Create active exam session
      const activeExamSession = {
        paperId,
        status: "in_progress" as const,
        startedAt: new Date().toISOString(),
        pausedAt: null,
        remainingTime: exam.duration * 60, // Convert minutes to seconds
        connectedStudents: await this.getConnectedStudentsCount(paperId),
        adminConnected: true,
      }

      await SessionModel.setActiveExam(activeExamSession)

      // Start exam timer
      this.startExamTimer(paperId, exam.duration * 60)

      // Notify all students
      this.io.to(`exam_${paperId}`).emit("exam_started", {
        paperId,
        duration: exam.duration * 60,
        serverTime: new Date().toISOString(),
        examTitle: exam.title,
      })

      // Log admin action
      await AdminModel.logAction({
        adminId,
        action: "exam_started",
        paperId,
        details: {
          duration: exam.duration,
          connectedStudents: activeExamSession.connectedStudents,
        },
        ipAddress: socket.handshake.address,
        userAgent: socket.handshake.headers["user-agent"],
      })

      socket.emit("exam_start_success", {
        paperId,
        startedAt: activeExamSession.startedAt,
        duration: exam.duration,
      })

      console.log(`Exam ${paperId} started by admin ${adminId}`)
    } catch (error) {
      console.error("Error in start_exam:", error)
      socket.emit("error", { message: "Failed to start exam" })
    }
  }

  private async handlePauseExam(socket: any, data: { paperId: string; adminId: string }) {
    try {
      const { paperId, adminId } = data

      // Update exam status
      await ExamModel.updateExamStatus(paperId, "paused")

      // Update active exam session
      const activeExam = await SessionModel.getActiveExam()
      if (activeExam) {
        activeExam.status = "paused"
        activeExam.pausedAt = new Date().toISOString()
        await SessionModel.setActiveExam(activeExam)
      }

      // Stop timer
      if (this.examTimer) {
        clearInterval(this.examTimer)
        this.examTimer = null
      }

      // Notify all students
      this.io.to(`exam_${paperId}`).emit("exam_paused", {
        paperId,
        pausedAt: new Date().toISOString(),
        remainingTime: activeExam?.remainingTime || 0,
      })

      // Log admin action
      await AdminModel.logAction({
        adminId,
        action: "exam_paused",
        paperId,
        details: {
          remainingTime: activeExam?.remainingTime || 0,
        },
        ipAddress: socket.handshake.address,
        userAgent: socket.handshake.headers["user-agent"],
      })

      socket.emit("exam_pause_success", { paperId })
      console.log(`Exam ${paperId} paused by admin ${adminId}`)
    } catch (error) {
      console.error("Error in pause_exam:", error)
      socket.emit("error", { message: "Failed to pause exam" })
    }
  }

  private async handleStopExam(socket: any, data: { paperId: string; adminId: string }) {
    try {
      const { paperId, adminId } = data

      // Update exam status
      await ExamModel.updateExamStatus(paperId, "completed")

      // Stop timer
      if (this.examTimer) {
        clearInterval(this.examTimer)
        this.examTimer = null
      }

      // Auto-submit all active students
      const studentSessions = await StudentModel.getAllStudentSessions(paperId)
      for (const [whatsappNumber, session] of Object.entries(studentSessions)) {
        const s = session as { status: string }
        if (s.status === "in_progress" || s.status === "waiting") {
          await StudentModel.submitExam(paperId, whatsappNumber, true)
        }
      }

      // Clear active exam session
      await SessionModel.clearActiveExam()

      // Notify all students
      this.io.to(`exam_${paperId}`).emit("exam_ended", {
        paperId,
        endedAt: new Date().toISOString(),
        reason: "admin_stopped",
      })

      // Log admin action
      await AdminModel.logAction({
        adminId,
        action: "exam_stopped",
        paperId,
        details: {
          studentsAutoSubmitted: Object.keys(studentSessions).length,
        },
        ipAddress: socket.handshake.address,
        userAgent: socket.handshake.headers["user-agent"],
      })

      socket.emit("exam_stop_success", { paperId })
      console.log(`Exam ${paperId} stopped by admin ${adminId}`)
    } catch (error) {
      console.error("Error in stop_exam:", error)
      socket.emit("error", { message: "Failed to stop exam" })
    }
  }

  private async handleGetLiveStats(socket: any, data: { paperId: string }) {
    try {
      const liveStats = await this.generateLiveStats(data.paperId)
      socket.emit("live_stats_response", liveStats)
    } catch (error) {
      console.error("Error in get_live_stats:", error)
      socket.emit("error", { message: "Failed to get live stats" })
    }
  }

  private async handleDisconnect(socket: any) {
    try {
      // Find and remove student session
      const studentSessions = await SessionModel.getAllStudentSessions()
      for (const [whatsappNumber, session] of Object.entries(studentSessions)) {
        if (session.socketId === socket.id) {
          await SessionModel.removeStudentSession(whatsappNumber)
          console.log(`Student ${whatsappNumber} disconnected`)
          break
        }
      }

      console.log(`Client disconnected: ${socket.id}`)
    } catch (error) {
      console.error("Error in disconnect:", error)
    }
  }

  private startExamTimer(paperId: string, durationInSeconds: number) {
    let remainingTime = durationInSeconds

    this.examTimer = setInterval(async () => {
      remainingTime -= 1

      // Update remaining time in Redis
      await SessionModel.updateActiveExamTime(remainingTime)

      // Send time updates to all students
      this.io.to(`exam_${paperId}`).emit("time_update", {
        remainingTime,
        serverTime: new Date().toISOString(),
      })

      // Send time warnings
      const warningTimes = [30 * 60, 10 * 60, 5 * 60, 1 * 60] // 30, 10, 5, 1 minutes
      if (warningTimes.includes(remainingTime)) {
        const minutes = Math.floor(remainingTime / 60)
        this.io.to(`exam_${paperId}`).emit("exam_warning", {
          type: "time_warning",
          message: `${minutes} minute${minutes !== 1 ? "s" : ""} remaining`,
          remainingTime,
        })
      }

      // Auto-end exam when time is up
      if (remainingTime <= 0) {
        await this.autoEndExam(paperId)
      }
    }, 1000)
  }

  private async autoEndExam(paperId: string) {
    try {
      // Stop timer
      if (this.examTimer) {
        clearInterval(this.examTimer)
        this.examTimer = null
      }

      // Update exam status
      await ExamModel.updateExamStatus(paperId, "completed")

      // Auto-submit all active students
      const studentSessions = await StudentModel.getAllStudentSessions(paperId)
      for (const [whatsappNumber, session] of Object.entries(studentSessions)) {
        const s = session as { status: string }
        if (s.status === "in_progress" || s.status === "waiting") {
          await StudentModel.submitExam(paperId, whatsappNumber, true)
        }
      }

      // Clear active exam session
      await SessionModel.clearActiveExam()

      // Notify all students and admin
      this.io.to(`exam_${paperId}`).emit("exam_ended", {
        paperId,
        endedAt: new Date().toISOString(),
        reason: "time_expired",
      })

      this.io.to("admin").emit("exam_auto_ended", {
        paperId,
        endedAt: new Date().toISOString(),
        studentsAutoSubmitted: Object.keys(studentSessions).length,
      })

      console.log(`Exam ${paperId} auto-ended due to time expiry`)
    } catch (error) {
      console.error("Error in auto-end exam:", error)
    }
  }

  private async getConnectedStudentsCount(paperId: string): Promise<number> {
    const sockets = await this.io.in(`exam_${paperId}`).fetchSockets()
    return sockets.length
  }

  private async generateLiveStats(paperId: string) {
    try {
      const studentSessions = await StudentModel.getAllStudentSessions(paperId)
      const connectedStudents = await this.getConnectedStudentsCount(paperId)

      let totalAnswered = 0
      const totalStudents = Object.keys(studentSessions).length
      const questionStats: Record<string, number> = {}

      for (const session of Object.values(studentSessions)) {
        const s = session as { answers: Record<string, any> }
        totalAnswered += Object.keys(s.answers).length

        for (const questionId of Object.keys(s.answers)) {
          questionStats[questionId] = (questionStats[questionId] || 0) + 1
        }
      }

      return {
        paperId,
        connectedStudents,
        totalStudents,
        totalAnswered,
        averageProgress: totalStudents > 0 ? Math.round((totalAnswered / (totalStudents * 50)) * 100) : 0,
        questionStats,
        timestamp: new Date().toISOString(),
      }
    } catch (error) {
      console.error("Error generating live stats:", error)
      return null
    }
  }

  public getIO(): SocketIOServer {
    return this.io
  }
}
