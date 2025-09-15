import { getPostgresPool } from "../database/postgres"
import type { AdminLog } from "./types"

export class AdminModel {
  static async logAction(log: Omit<AdminLog, "id" | "timestamp">) {
    const pool = getPostgresPool()
    const client = await pool.connect()

    try {
      await client.query(
        `INSERT INTO admin_logs (admin_id, action, paper_id, details, ip_address, user_agent)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [log.adminId, log.action, log.paperId, JSON.stringify(log.details), log.ipAddress, log.userAgent],
      )
    } finally {
      client.release()
    }
  }

  static async getAdminLogs(paperId?: string, limit = 100): Promise<AdminLog[]> {
    const pool = getPostgresPool()
    const client = await pool.connect()

    try {
      let query = "SELECT * FROM admin_logs"
      const params: any[] = []

      if (paperId) {
        query += " WHERE paper_id = $1"
        params.push(paperId)
      }

      query += " ORDER BY timestamp DESC LIMIT $" + (params.length + 1)
      params.push(limit)

      const result = await client.query(query, params)
      return result.rows.map((row) => ({
        id: row.id,
        adminId: row.admin_id,
        action: row.action,
        paperId: row.paper_id,
        timestamp: row.timestamp.toISOString(),
        details: row.details,
        ipAddress: row.ip_address,
        userAgent: row.user_agent,
      }))
    } finally {
      client.release()
    }
  }

  static async authenticate(username: string, password: string): Promise<boolean> {
    // Simple hardcoded authentication as per requirements
    return username === "admin" && password === "admin"
  }
}
