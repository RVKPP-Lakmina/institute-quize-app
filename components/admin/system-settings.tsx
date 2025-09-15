"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card"
import { Alert, AlertDescription } from "../ui/alert"
import { Settings, Database, Server, Shield } from "lucide-react"

interface SystemSettingsProps {
  adminId: string
}

export function SystemSettings({ adminId }: SystemSettingsProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">System Settings</h2>
        <p className="text-slate-600">Configure system-wide settings and preferences</p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5" />
              Database Configuration
            </CardTitle>
            <CardDescription>MongoDB, PostgreSQL, and Redis connection settings</CardDescription>
          </CardHeader>
          <CardContent>
            <Alert>
              <Database className="h-4 w-4" />
              <AlertDescription>
                Database connections are configured via environment variables. Check your .env file for MongoDB_URI,
                POSTGRES_URI, and REDIS_URI settings.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Server className="w-5 h-5" />
              WebSocket Configuration
            </CardTitle>
            <CardDescription>Real-time communication settings</CardDescription>
          </CardHeader>
          <CardContent>
            <Alert>
              <Server className="h-4 w-4" />
              <AlertDescription>
                WebSocket server is running on the same port as the web server. Maximum concurrent connections: 1000
                students per exam.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Security Settings
            </CardTitle>
            <CardDescription>Authentication and security configuration</CardDescription>
          </CardHeader>
          <CardContent>
            <Alert>
              <Shield className="h-4 w-4" />
              <AlertDescription>
                Admin authentication uses hardcoded credentials (admin/admin). Student authentication is based on
                WhatsApp numbers. All exam data is stored securely with proper validation.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              System Information
            </CardTitle>
            <CardDescription>Current system status and information</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Version:</span>
                <span className="font-mono">1.0.0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Environment:</span>
                <span className="font-mono">{process.env.NODE_ENV || "development"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Admin ID:</span>
                <span className="font-mono">{adminId}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
