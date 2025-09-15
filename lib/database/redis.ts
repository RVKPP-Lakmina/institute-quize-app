import { createClient } from "redis"

let redisClient: ReturnType<typeof createClient>

export async function connectToRedis() {
  if (redisClient) {
    return redisClient
  }

  try {
    redisClient = createClient({
      url: process.env.REDIS_URI || "redis://localhost:6379",
    })

    redisClient.on("error", (err) => console.error("Redis Client Error", err))
    await redisClient.connect()
    console.log("Connected to Redis")
    return redisClient
  } catch (error) {
    console.error("Redis connection error:", error)
    throw error
  }
}

export { redisClient }
