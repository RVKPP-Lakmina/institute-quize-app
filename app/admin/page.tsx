"use client"

import { useEffect, useState } from "react"
import { AdminAuth } from "../../components/admin/admin-auth"
import { AdminDashboard } from "../../components/admin/admin-dashboard"

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [adminId, setAdminId] = useState("")

  // Check for existing session
  useEffect(() => {
    const savedSession = localStorage.getItem("admin_session")
    if (savedSession) {
      const session = JSON.parse(savedSession)
      if (session.expires > Date.now()) {
        setIsAuthenticated(true)
        setAdminId(session.adminId)
      } else {
        localStorage.removeItem("admin_session")
      }
    }
  }, [])

  const handleAuthentication = (adminId: string) => {
    setAdminId(adminId)
    setIsAuthenticated(true)

    // Save session for 8 hours
    const session = {
      adminId,
      expires: Date.now() + 8 * 60 * 60 * 1000,
    }
    localStorage.setItem("admin_session", JSON.stringify(session))
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    setAdminId("")
    localStorage.removeItem("admin_session")
  }

  if (!isAuthenticated) {
    return <AdminAuth onAuthenticate={handleAuthentication} />
  }

  return <AdminDashboard adminId={adminId} onLogout={handleLogout} />
}
