import express from "express";

import {
  verifyFirebaseToken,
} from "../middleware/firebase-auth.middleware.js";

const authTestRoutes = express.Router();

authTestRoutes.get(
  "/me",
  verifyFirebaseToken,
  (req, res) => {
    res.status(200).json({
      success: true,
      message:
        "Firebase authentication successful",
      firebaseUser: {
        uid: req.firebaseUser.uid,
        email: req.firebaseUser.email || null,
      },
    });
  }
);

export default authTestRoutes;