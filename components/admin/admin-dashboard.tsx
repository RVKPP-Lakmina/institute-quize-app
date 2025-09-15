"use client"

import { useEffect, useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs"
import { Button } from "../ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card"
import { Badge } from "../ui/badge"
import { LogOut, Plus, Settings, BarChart3, Users, FileText, Play, Pause, Square } from "lucide-react"
import { ExamManager } from "./exam-manager"
import { LiveMonitor } from "./live-monitor"
import { ExamResults } from "./exam-results"
import { SystemSettings } from "./system-settings"
import { wsClient } from "../../lib/websocket/client"
import type { ExamConfig } from "../../lib/models/types"

interface AdminDashboardProps {
  adminId: string
  onLogout: () => void
}

interface DashboardStats {
  totalExams: number
  activeExams: number
  totalStudents: number
  completedExams: number
}

export function AdminDashboard({ adminId, onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState("overview")
  const [stats, setStats] = useState<DashboardStats>({
    totalExams: 0,
    activeExams: 0,
    totalStudents: 0,
    completedExams: 0,
  })
  const [recentExams, setRecentExams] = useState<ExamConfig[]>([])
  const [isConnected, setIsConnected] = useState(false)

  // Initialize WebSocket connection
  useEffect(() => {
    const socket = wsClient.connect()

    wsClient.onError((data) => {
      console.error("Admin WebSocket error:", data)
      setIsConnected(false)
    })

    // Join as admin
    wsClient.joinAsAdmin(adminId)
    setIsConnected(true)

    return () => {
      wsClient.disconnect()
    }
  }, [adminId])

  // Load dashboard data
  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      const [statsResponse, examsResponse] = await Promise.all([
        fetch("/api/admin/dashboard/stats"),
        fetch("/api/admin/exams"),
      ])

      if (statsResponse.ok) {
        const statsData = await statsResponse.json()
        setStats(statsData)
      }

      if (examsResponse.ok) {
        const examsData = await examsResponse.json()
        setRecentExams(examsData.slice(0, 5)) // Show only recent 5 exams
      }
    } catch (error) {
      console.error("Error loading dashboard data:", error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "draft":
        return "bg-gray-100 text-gray-800"
      case "scheduled":
        return "bg-blue-100 text-blue-800"
      case "in_progress":
        return "bg-green-100 text-green-800"
      case "paused":
        return "bg-yellow-100 text-yellow-800"
      case "completed":
        return "bg-slate-100 text-slate-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Settings className="w-6 h-6 text-slate-600" />
                <h1 className="text-xl font-bold text-slate-800">Quiz Management System</h1>
              </div>
              <Badge variant={isConnected ? "default" : "destructive"}>
                {isConnected ? "Connected" : "Disconnected"}
              </Badge>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm text-slate-600">Welcome, {adminId}</span>
              <Button variant="outline" size="sm" onClick={onLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="exams" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Exams
            </TabsTrigger>
            <TabsTrigger value="monitor" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Live Monitor
            </TabsTrigger>
            <TabsTrigger value="results" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Results
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Settings
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Exams</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalExams}</div>
                  <p className="text-xs text-muted-foreground">All time</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Exams</CardTitle>
                  <Play className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.activeExams}</div>
                  <p className="text-xs text-muted-foreground">Currently running</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalStudents}</div>
                  <p className="text-xs text-muted-foreground">Participated</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Completed</CardTitle>
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.completedExams}</div>
                  <p className="text-xs text-muted-foreground">Finished exams</p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Exams */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Recent Exams</CardTitle>
                    <CardDescription>Latest exam activities</CardDescription>
                  </div>
                  <Button onClick={() => setActiveTab("exams")}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create New
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentExams.length === 0 ? (
                    <div className="text-center py-8 text-slate-500">
                      <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No exams created yet</p>
                      <Button className="mt-4" onClick={() => setActiveTab("exams")}>
                        Create Your First Exam
                      </Button>
                    </div>
                  ) : (
                    recentExams.map((exam) => (
                      <div key={exam.paperId} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <h4 className="font-medium text-slate-800">{exam.title}</h4>
                          <p className="text-sm text-slate-600">
                            {exam.examDate} at {exam.examTime} • {exam.duration} minutes
                          </p>
                          <p className="text-xs text-slate-500 mt-1">Created {formatDate(exam.createdAt)}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge className={getStatusColor(exam.status)}>{exam.status}</Badge>
                          <div className="flex gap-1">
                            {exam.status === "scheduled" && (
                              <Button size="sm" variant="outline">
                                <Play className="w-4 h-4" />
                              </Button>
                            )}
                            {exam.status === "in_progress" && (
                              <>
                                <Button size="sm" variant="outline">
                                  <Pause className="w-4 h-4" />
                                </Button>
                                <Button size="sm" variant="outline">
                                  <Square className="w-4 h-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Exams Tab */}
          <TabsContent value="exams">
            <ExamManager adminId={adminId} onDataChange={loadDashboardData} />
          </TabsContent>

          {/* Live Monitor Tab */}
          <TabsContent value="monitor">
            <LiveMonitor adminId={adminId} />
          </TabsContent>

          {/* Results Tab */}
          <TabsContent value="results">
            <ExamResults adminId={adminId} />
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <SystemSettings adminId={adminId} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
