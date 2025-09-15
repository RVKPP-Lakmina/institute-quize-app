"use client"

import { useEffect, useState, useCallback } from "react"
import { useSearchParams } from "next/navigation"
import { StudentQuizInterface } from "../../components/student/student-quiz-interface"
import { StudentAuth } from "../../components/student/student-auth"

export default function StudentPage() {
  const searchParams = useSearchParams()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [whatsappNumber, setWhatsappNumber] = useState("")

  // Get paperId from URL params or default
  const paperId = searchParams.get("paperId") || "default_paper_2024"
  const isStudent = searchParams.get("isStudent") === "1"

  // Redirect if not accessed as student
  useEffect(() => {
    if (!isStudent) {
      window.location.href = "/admin"
    }
  }, [isStudent])

  const handleAuthentication = useCallback((number: string) => {
    setWhatsappNumber(number)
    setIsAuthenticated(true)
  }, [])

  if (!isStudent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Access Denied</h1>
          <p className="text-gray-600">This page is only accessible to students.</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <StudentAuth onAuthenticate={handleAuthentication} paperId={paperId} />
  }

  return (
    <StudentQuizInterface
      whatsappNumber={whatsappNumber}
      paperId={paperId}
      onLogout={() => setIsAuthenticated(false)}
    />
  )
}
