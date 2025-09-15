"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card"
import { Button } from "../ui/button"
import { Badge } from "../ui/badge"
import { BarChart3, Download, Eye, Users, Trophy, Clock } from "lucide-react"

interface ExamResultsProps {
  adminId: string
}

interface ExamResult {
  paperId: string
  title: string
  status: string
  totalStudents: number
  completedStudents: number
  averageScore: number
  averageTime: number
  examDate: string
}

export function ExamResults({ adminId }: ExamResultsProps) {
  const [results, setResults] = useState<ExamResult[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadResults()
  }, [])

  const loadResults = async () => {
    try {
      const response = await fetch("/api/admin/results")
      if (response.ok) {
        const data = await response.json()
        setResults(data)
      }
    } catch (error) {
      console.error("Error loading results:", error)
    } finally {
      setLoading(false)
    }
  }

  const downloadResults = async (paperId: string) => {
    try {
      const response = await fetch(`/api/admin/results/${paperId}/export`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `exam_results_${paperId}.csv`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      }
    } catch (error) {
      console.error("Error downloading results:", error)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600 mx-auto mb-4"></div>
            <p className="text-slate-600">Loading results...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Exam Results</h2>
        <p className="text-slate-600">View and analyze completed exam results</p>
      </div>

      {results.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center h-64">
            <BarChart3 className="w-16 h-16 text-slate-400 mb-4" />
            <h3 className="text-lg font-medium text-slate-800 mb-2">No Results Available</h3>
            <p className="text-slate-600 text-center">Complete some exams to view results and analytics</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {results.map((result) => (
            <Card key={result.paperId}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{result.title}</CardTitle>
                    <CardDescription>Paper ID: {result.paperId}</CardDescription>
                  </div>
                  <Badge className="bg-slate-100 text-slate-800">{result.status}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-slate-500" />
                    <div>
                      <div className="text-sm font-medium">{result.completedStudents}</div>
                      <div className="text-xs text-slate-500">Completed</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-slate-500" />
                    <div>
                      <div className="text-sm font-medium">{result.averageScore.toFixed(1)}%</div>
                      <div className="text-xs text-slate-500">Average Score</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-500" />
                    <div>
                      <div className="text-sm font-medium">{Math.round(result.averageTime)}m</div>
                      <div className="text-xs text-slate-500">Average Time</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-slate-500" />
                    <div>
                      <div className="text-sm font-medium">{result.totalStudents}</div>
                      <div className="text-xs text-slate-500">Total Students</div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button size="sm" variant="outline">
                    <Eye className="w-4 h-4 mr-2" />
                    View Details
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => downloadResults(result.paperId)}>
                    <Download className="w-4 h-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
