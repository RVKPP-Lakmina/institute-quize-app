import { type NextRequest, NextResponse } from "next/server"
import { AdminModel } from "../../../../lib/models/admin"

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json()

    if (!username || !password) {
      return NextResponse.json({ error: "Username and password are required" }, { status: 400 })
    }

    const isValid = await AdminModel.authenticate(username, password)

    if (!isValid) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    // Log successful login
    await AdminModel.logAction({
      adminId: username,
      action: "login",
      details: { success: true },
      ipAddress: request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown",
      userAgent: request.headers.get("user-agent") ?? undefined,
    })

    return NextResponse.json({
      success: true,
      adminId: username,
      message: "Login successful",
    })
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
