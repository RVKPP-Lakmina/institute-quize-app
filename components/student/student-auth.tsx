"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card"
import { Alert, AlertDescription } from "../ui/alert"
import { Loader2, Smartphone } from "lucide-react"

interface StudentAuthProps {
  onAuthenticate: (whatsappNumber: string) => void
  paperId: string
}

export function StudentAuth({ onAuthenticate, paperId }: StudentAuthProps) {
  const [whatsappNumber, setWhatsappNumber] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    // Validate WhatsApp number
    const cleanNumber = whatsappNumber.replace(/\D/g, "")
    if (cleanNumber.length < 9 || cleanNumber.length > 15) {
      setError("Please enter a valid WhatsApp number (9-15 digits)")
      return
    }

    setIsLoading(true)

    try {
      // Simulate authentication delay
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Format number with country code if not present
      const formattedNumber = cleanNumber.startsWith("94") ? cleanNumber : `94${cleanNumber}`
      onAuthenticate(formattedNumber)
    } catch (err) {
      setError("Authentication failed. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
            <Smartphone className="w-6 h-6 text-blue-600" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-800">Student Authentication</CardTitle>
          <CardDescription className="text-gray-600">Enter your WhatsApp number to access the quiz</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="whatsapp" className="block text-sm font-medium text-gray-700 mb-2">
                WhatsApp Number
              </label>
              <Input
                id="whatsapp"
                type="tel"
                placeholder="e.g. 771234567"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                required
                disabled={isLoading}
                className="text-center"
              />
              <p className="text-xs text-gray-500 mt-1">
                Enter your number without country code (will be added automatically)
              </p>
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full" disabled={isLoading || !whatsappNumber.trim()}>
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Authenticating...
                </>
              ) : (
                "Enter Quiz"
              )}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-500">
            <p>
              Paper ID: <span className="font-mono font-medium">{paperId}</span>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
