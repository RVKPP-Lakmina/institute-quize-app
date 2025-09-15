import { MongoClient, type Db } from "mongodb"

let client: MongoClient
let db: Db

export async function connectToMongoDB(): Promise<Db> {
  if (db) {
    return db
  }

  try {
    client = new MongoClient(process.env.MONGODB_URI || "mongodb://localhost:27017")
    await client.connect()
    db = client.db("quizdb")
    console.log("Connected to MongoDB")
    return db
  } catch (error) {
    console.error("MongoDB connection error:", error)
    throw error
  }
}

export async function closeMongoDB() {
  if (client) {
    await client.close()
  }
}
