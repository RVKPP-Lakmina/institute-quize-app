"use client"

import { io, type Socket } from "socket.io-client"

export class WebSocketClient {
  private socket: Socket | null = null
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5

  connect(): Socket {
    if (this.socket?.connected) {
      return this.socket
    }

    this.socket = io(process.env.NODE_ENV === "production" ? "" : "http://localhost:3000", {
      transports: ["websocket", "polling"],
      timeout: 20000,
      forceNew: true,
    })

    this.setupEventHandlers()
    return this.socket
  }

  private setupEventHandlers() {
    if (!this.socket) return

    this.socket.on("connect", () => {
      console.log("Connected to WebSocket server")
      this.reconnectAttempts = 0
    })

    this.socket.on("disconnect", (reason) => {
      console.log("Disconnected from WebSocket server:", reason)

      if (reason === "io server disconnect") {
        // Server disconnected, try to reconnect
        this.handleReconnect()
      }
    })

    this.socket.on("connect_error", (error) => {
      console.error("WebSocket connection error:", error)
      this.handleReconnect()
    })

    this.socket.on("error", (error) => {
      console.error("WebSocket error:", error)
    })
  }

  private handleReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++
      console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`)

      setTimeout(() => {
        this.socket?.connect()
      }, Math.pow(2, this.reconnectAttempts) * 1000) // Exponential backoff
    } else {
      console.error("Max reconnection attempts reached")
    }
  }

  // Student Methods
  joinAsStudent(whatsappNumber: string, paperId: string) {
    this.socket?.emit("student_join", { whatsappNumber, paperId })
  }

  saveAnswer(whatsappNumber: string, paperId: string, questionId: string, answer: string, timeSpent: number) {
    this.socket?.emit("save_answer", {
      whatsappNumber,
      paperId,
      questionId,
      answer,
      timeSpent,
    })
  }

  requestTimeSync(whatsappNumber: string) {
    this.socket?.emit("request_time_sync", {
      whatsappNumber,
      clientTime: new Date().toISOString(),
    })
  }

  sendHeartbeat(whatsappNumber: string) {
    this.socket?.emit("student_heartbeat", { whatsappNumber })
  }

  // Admin Methods
  joinAsAdmin(adminId: string) {
    this.socket?.emit("admin_join", { adminId })
  }

  startExam(paperId: string, adminId: string) {
    this.socket?.emit("start_exam", { paperId, adminId })
  }

  pauseExam(paperId: string, adminId: string) {
    this.socket?.emit("pause_exam", { paperId, adminId })
  }

  stopExam(paperId: string, adminId: string) {
    this.socket?.emit("stop_exam", { paperId, adminId })
  }

  getLiveStats(paperId: string) {
    this.socket?.emit("get_live_stats", { paperId })
  }

  // Event Listeners
  onStudentJoined(callback: (data: any) => void) {
    this.socket?.on("student_joined", callback)
  }

  onExamStarted(callback: (data: any) => void) {
    this.socket?.on("exam_started", callback)
  }

  onExamPaused(callback: (data: any) => void) {
    this.socket?.on("exam_paused", callback)
  }

  onExamEnded(callback: (data: any) => void) {
    this.socket?.on("exam_ended", callback)
  }

  onTimeUpdate(callback: (data: any) => void) {
    this.socket?.on("time_update", callback)
  }

  onExamWarning(callback: (data: any) => void) {
    this.socket?.on("exam_warning", callback)
  }

  onAnswerSaved(callback: (data: any) => void) {
    this.socket?.on("answer_saved", callback)
  }

  onTimeSyncResponse(callback: (data: any) => void) {
    this.socket?.on("time_sync_response", callback)
  }

  onLiveStatsUpdate(callback: (data: any) => void) {
    this.socket?.on("live_stats_update", callback)
  }

  onError(callback: (data: any) => void) {
    this.socket?.on("error", callback)
  }

  disconnect() {
    this.socket?.disconnect()
    this.socket = null
  }

  isConnected(): boolean {
    return this.socket?.connected || false
  }
}

// Singleton instance
export const wsClient = new WebSocketClient()
