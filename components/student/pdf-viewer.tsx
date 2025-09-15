"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { Alert, AlertDescription } from "../ui/alert"
import { FileText, AlertTriangle } from "lucide-react"

interface PDFViewerProps {
  paperId: string
}

export function PDFViewer({ paperId }: PDFViewerProps) {
  const [pdfUrl, setPdfUrl] = useState<string>("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchPdfUrl = async () => {
      try {
        const response = await fetch(`/api/student/exam/${paperId}/pdf`)
        if (response.ok) {
          const data = await response.json()
          setPdfUrl(data.pdfUrl || `/papers/${paperId}.pdf`)
        } else {
          throw new Error("Failed to load PDF")
        }
      } catch (err) {
        console.error("Error loading PDF:", err)
        setError("Failed to load question paper")
        // Fallback to default path
        setPdfUrl(`/papers/${paperId}.pdf`)
      } finally {
        setLoading(false)
      }
    }

    fetchPdfUrl()
  }, [paperId])

  if (loading) {
    return (
      <Card className="h-[500px]">
        <CardContent className="flex items-center justify-center h-full">
          <div className="text-center">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">Loading question paper...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="h-[500px]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-600" />
          Question Paper
        </CardTitle>
      </CardHeader>
      <CardContent className="h-[400px] p-2">
        {error ? (
          <Alert variant="destructive" className="h-full flex items-center justify-center">
            <div className="text-center">
              <AlertTriangle className="w-12 h-12 mx-auto mb-4" />
              <AlertDescription className="text-lg">{error}</AlertDescription>
              <p className="text-sm text-gray-600 mt-2">Please contact the administrator if this problem persists.</p>
            </div>
          </Alert>
        ) : (
          <iframe
            src={pdfUrl}
            width="100%"
            height="100%"
            style={{ border: "none", borderRadius: "8px" }}
            title="Question Paper"
            onError={() => setError("Failed to display PDF")}
          />
        )}
      </CardContent>
    </Card>
  )
}
