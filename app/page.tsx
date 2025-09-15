"use client"

import { useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card"
import { Button } from "../components/ui/button"
import { Badge } from "../components/ui/badge"
import { Users, Settings, BookOpen, ArrowRight } from "lucide-react"

export default function HomePage() {
  useEffect(() => {
    // Redirect based on URL parameters
    const urlParams = new URLSearchParams(window.location.search)
    const isStudent = urlParams.get("isStudent") === "1"
    const paperId = urlParams.get("paperId")

    if (isStudent && paperId) {
      window.location.href = `/student?isStudent=1&paperId=${paperId}`
    }
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-800 mb-6">Quiz Management System</h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            A comprehensive real-time quiz platform supporting 100+ concurrent students with live monitoring,
            WebSocket-based communication, and advanced analytics.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Badge variant="secondary" className="px-4 py-2 text-sm">
              Real-time WebSocket
            </Badge>
            <Badge variant="secondary" className="px-4 py-2 text-sm">
              100+ Concurrent Users
            </Badge>
            <Badge variant="secondary" className="px-4 py-2 text-sm">
              MongoDB + PostgreSQL + Redis
            </Badge>
            <Badge variant="secondary" className="px-4 py-2 text-sm">
              Docker Ready
            </Badge>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Student Access */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-xl">Student Access</CardTitle>
                  <CardDescription>Take exams with real-time monitoring</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-600 mb-6">
                <li>• WhatsApp number authentication</li>
                <li>• Real-time answer saving</li>
                <li>• Auto-submit on time expiry</li>
                <li>• PDF question paper viewer</li>
                <li>• Live timer and warnings</li>
              </ul>
              <div className="space-y-3">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800 font-medium">Access URL Format:</p>
                  <code className="text-xs text-blue-600 break-all">/student?isStudent=1&paperId=your_paper_id</code>
                </div>
                <Button
                  className="w-full"
                  onClick={() => (window.location.href = "/student?isStudent=1&paperId=demo_paper")}
                >
                  <BookOpen className="w-4 h-4 mr-2" />
                  Demo Student Access
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Admin Access */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center">
                  <Settings className="w-6 h-6 text-slate-600" />
                </div>
                <div>
                  <CardTitle className="text-xl">Admin Dashboard</CardTitle>
                  <CardDescription>Manage exams and monitor students</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-600 mb-6">
                <li>• Create and configure exams</li>
                <li>• Upload PDF question papers</li>
                <li>• Real-time student monitoring</li>
                <li>• Start/pause/stop exam controls</li>
                <li>• Export results and analytics</li>
              </ul>
              <div className="space-y-3">
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-sm text-slate-800 font-medium">Default Credentials:</p>
                  <code className="text-xs text-slate-600">Username: admin | Password: admin</code>
                </div>
                <Button
                  variant="outline"
                  className="w-full bg-transparent"
                  onClick={() => (window.location.href = "/admin")}
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Admin Dashboard
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Features */}
        <div className="mt-16 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-8">System Features</h2>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="p-6 bg-white rounded-lg shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-2">Real-time Communication</h3>
              <p className="text-sm text-gray-600">
                WebSocket-based live updates for answers, timing, and exam control
              </p>
            </div>
            <div className="p-6 bg-white rounded-lg shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-2">Scalable Architecture</h3>
              <p className="text-sm text-gray-600">MongoDB, PostgreSQL, Redis with Docker containerization</p>
            </div>
            <div className="p-6 bg-white rounded-lg shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-2">Advanced Monitoring</h3>
              <p className="text-sm text-gray-600">Live student tracking, progress analytics, and result exports</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
