import { Pool } from "pg"

let pool: Pool

export function getPostgresPool(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.POSTGRES_URI || "postgresql://postgres:password@localhost:5432/quizdb",
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    })
  }
  return pool
}

export async function initializePostgresTables() {
  const client = await pool.connect()
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS admin_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        admin_id VARCHAR(255) NOT NULL,
        action VARCHAR(255) NOT NULL,
        paper_id VARCHAR(255),
        timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        details JSONB,
        ip_address INET,
        user_agent TEXT
      );

      CREATE INDEX IF NOT EXISTS idx_admin_logs_timestamp ON admin_logs(timestamp);
      CREATE INDEX IF NOT EXISTS idx_admin_logs_paper_id ON admin_logs(paper_id);
    `)
    console.log("PostgreSQL tables initialized")
  } catch (error) {
    console.error("Error initializing PostgreSQL tables:", error)
    throw error
  } finally {
    client.release()
  }
}
