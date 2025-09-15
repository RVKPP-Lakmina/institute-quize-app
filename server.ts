import { createServer } from "http"
import { parse } from "url"
import next from "next"
import { WebSocketServer } from "./lib/websocket/server"
import { initializePostgresTables } from "./lib/database/postgres"
import { connectToMongoDB } from "./lib/database/mongodb"
import { connectToRedis } from "./lib/database/redis"

const dev = process.env.NODE_ENV !== "production"
const hostname = "localhost"
const port = Number.parseInt(process.env.PORT || "3000", 10)

const app = next({ dev, hostname, port })
const handle = app.getRequestHandler()

app.prepare().then(async () => {
  // Initialize databases
  try {
    await connectToMongoDB()
    await connectToRedis()
    await initializePostgresTables()
    console.log("All databases connected successfully")
  } catch (error) {
    console.error("Database connection failed:", error)
    process.exit(1)
  }

  const server = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url!, true)
      await handle(req, res, parsedUrl)
    } catch (err) {
      console.error("Error occurred handling", req.url, err)
      res.statusCode = 500
      res.end("internal server error")
    }
  })

  // Initialize WebSocket server
  const wsServer = new WebSocketServer(server)
  console.log("WebSocket server initialized")

  server
    .once("error", (err) => {
      console.error(err)
      process.exit(1)
    })
    .listen(port, () => {
      console.log(`> Ready on http://${hostname}:${port}`)
    })
})
