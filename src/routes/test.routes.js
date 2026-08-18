import express from "express";
import { getDB } from "../config/db.js";

const router = express.Router();

router.get("/mongo-test", async (req, res) => {
  try {
    const db = getDB();

    const result = await db.command({ ping: 1 });

    res.json({
      success: true,
      message: "MongoDB is working",
      result,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "MongoDB test failed",
    });
  }
});

export default router;