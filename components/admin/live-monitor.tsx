"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card"
import { Badge } from "../ui/badge"
import { Progress } from "../ui/progress"
import { Users, CheckCircle, Activity } from "lucide-react"
import { wsClient } from "../../lib/websocket/client"

interface LiveMonitorProps {
  adminId: string
}

interface LiveStats {
  paperId: string
  connectedStudents: number
  totalStudents: number
  totalAnswered: number
  averageProgress: number
  questionStats: Record<string, number>
  timestamp: string
}

export function LiveMonitor({ adminId }: LiveMonitorProps) {
  const [liveStats, setLiveStats] = useState<LiveStats | null>(null)
  const [activeExam, setActiveExam] = useState<any>(null)

  useEffect(() => {
    // Setup WebSocket listeners for live updates
    wsClient.onLiveStatsUpdate((data) => {
      setLiveStats(data)
    })

    // Load current active exam
    loadActiveExam()

    // Request live stats every 5 seconds
    const interval = setInterval(() => {
      if (activeExam) {
        wsClient.getLiveStats(activeExam.paperId)
      }
    }, 5000)

    return () => clearInterval(interval)
  }, [activeExam])

  const loadActiveExam = async () => {
    try {
      const response = await fetch("/api/admin/exams/active")
      if (response.ok) {
        const data = await response.json()
        setActiveExam(data)
        if (data) {
          wsClient.getLiveStats(data.paperId)
        }
      }
    } catch (error) {
      console.error("Error loading active exam:", error)
    }
  }

  if (!activeExam) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center h-64">
          <Activity className="w-16 h-16 text-slate-400 mb-4" />
          <h3 className="text-lg font-medium text-slate-800 mb-2">No Active Exam</h3>
          <p className="text-slate-600 text-center">Start an exam to monitor student activity in real-time</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Live Monitor</h2>
        <p className="text-slate-600">Real-time monitoring of {activeExam.title}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Connected Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{liveStats?.connectedStudents || 0}</div>
            <p className="text-xs text-muted-foreground">Currently online</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{liveStats?.totalStudents || 0}</div>
            <p className="text-xs text-muted-foreground">Joined exam</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Progress</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{liveStats?.averageProgress || 0}%</div>
            <p className="text-xs text-muted-foreground">Questions completed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Answers</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{liveStats?.totalAnswered || 0}</div>
            <p className="text-xs text-muted-foreground">Submitted</p>
          </CardContent>
        </Card>
      </div>

      {/* Question Progress */}
      {liveStats?.questionStats && (
        <Card>
          <CardHeader>
            <CardTitle>Question Progress</CardTitle>
            <CardDescription>Number of students who answered each question</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-5 md:grid-cols-10 gap-4">
              {Array.from({ length: 50 }, (_, i) => {
                const questionId = (i + 1).toString()
                const answeredCount = liveStats.questionStats[questionId] || 0
                const percentage = liveStats.totalStudents > 0 ? (answeredCount / liveStats.totalStudents) * 100 : 0

                return (
                  <div key={questionId} className="text-center">
                    <div className="text-sm font-medium mb-1">Q{questionId}</div>
                    <Progress value={percentage} className="h-2" />
                    <div className="text-xs text-slate-500 mt-1">{answeredCount}</div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Exam Status */}
      <Card>
        <CardHeader>
          <CardTitle>Exam Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium">{activeExam.title}</h3>
              <p className="text-sm text-slate-600">Duration: {activeExam.duration} minutes</p>
            </div>
            <Badge className="bg-green-100 text-green-800">{activeExam.status}</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
