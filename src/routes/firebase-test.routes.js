import express from "express";
// import { admin } from "../config/firebase-admin.js";
import admin from "../config/firebase-admin.js";


const firebaseTest = express.Router();

firebaseTest.get("/status", async (req, res) => {
  try {
    await admin.listUsers(1);

    return res.status(200).json({
      success: true,
      status: "UP",
      service: "Firebase Admin SDK",
      message:
        "Firebase Admin SDK is connected and working",
    });
  } catch (error) {
    console.error(
      "Firebase Admin test failed:",
      error.message
    );

    return res.status(503).json({
      success: false,
      status: "DOWN",
      service: "Firebase Admin SDK",
      message:
        "Firebase Admin SDK test failed",
      error: error.message,
    });
  }
});

export default firebaseTest;