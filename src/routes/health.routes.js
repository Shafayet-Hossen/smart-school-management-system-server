import express from "express";
import { getDb } from "../database/mongodb.js";

const router = express.Router();

/**
 * Basic API health check
 */
router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    status: "UP",
    message: "Smart School SaaS API is running",
    timestamp: new Date().toISOString(),
  });
});

/**
 * Database health check
 */
router.get("/db", async (req, res) => {
  try {
    const db = getDb();

    await db.command({
      ping: 1,
    });

    res.status(200).json({
      success: true,
      status: "UP",
      database: "MongoDB",
      message: "MongoDB connection is healthy",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error(
      "Database health check failed:",
      error.message
    );

    res.status(503).json({
      success: false,
      status: "DOWN",
      database: "MongoDB",
      message: "MongoDB connection is unavailable",
      error: error.message,
      timestamp: new Date().toISOString(),
    });
  }
});

export default router;