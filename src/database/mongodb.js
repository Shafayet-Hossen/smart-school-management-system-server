import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI;
const DB_NAME = process.env.DB_NAME;

if (!MONGODB_URI) {
  throw new Error("MONGODB_URI is not defined in .env");
}

if (!DB_NAME) {
  throw new Error("MONGODB_DB_NAME is not defined in .env");
}

const client = new MongoClient(MONGODB_URI);

let db = null;

/**
 * Connect to MongoDB
 */
export const connectDB = async () => {
  if (db) {
    return db;
  }

  try {
    await client.connect();

    db = client.db(DB_NAME);

    // Verify connection
    await db.command({ ping: 1 });

    console.log("MongoDB connected successfully");

    return db;
  } catch (error) {
    console.error(
      "MongoDB connection failed:",
      error.message
    );

    throw error;
  }
};

/**
 * Get the active database connection
 */
export const getDb = () => {
  if (!db) {
    throw new Error(
      "MongoDB is not connected. Call connectDB() first."
    );
  }

  return db;
};

/**
 * Close MongoDB connection
 */
export const closeDB = async () => {
  try {
    await client.close();

    db = null;

    console.log(
      "MongoDB connection closed"
    );
  } catch (error) {
    console.error(
      "Failed to close MongoDB connection:",
      error.message
    );

    throw error;
  }
};