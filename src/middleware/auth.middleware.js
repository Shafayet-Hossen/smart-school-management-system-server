import admin from "../config/firebase-admin.js";

import {
  findUserByFirebaseUid,
  updateUserLastLogin,
} from "../repositories/user.repository.js";

export const authenticate = async (
  req,
  res,
  next
) => {
  try {
    const authorization =
      req.headers.authorization;
      console.log("Authorization Header:",authorization);

    if (!authorization) {
      return res.status(401).json({
        success: false,
        message:
          "Authorization header is required",
      });
    }

    if (
      !authorization.startsWith("Bearer ")
    ) {
      return res.status(401).json({
        success: false,
        message:
          "Authorization header must use Bearer token",
      });
    }

    const idToken =
      authorization.substring(7).trim();
    console.log("auth_middleware",idToken);

    if (!idToken) {
      return res.status(401).json({
        success: false,
        message:
          "Authentication token is missing",
      });
    }

    // --------------------------------------
    // Verify Firebase ID Token
    // --------------------------------------

    const firebase_user =
      await admin.verifyIdToken(idToken);
    console.log("FirebaseUser:",firebase_user)
    // --------------------------------------
    // Find Application User in MongoDB
    // --------------------------------------

    const user = 
      await findUserByFirebaseUid(
        firebase_user.uid
      );

    if (!user) {
      return res.status(403).json({
        success: false,
        message:
          "Firebase account is authenticated, but no application user exists",
      });
    }

    // --------------------------------------
    // Check Account Status
    // --------------------------------------

    if (user.status !== "active") {
      return res.status(403).json({
        success: false,
        message:
          "User account is not active",
      });
    }

    // --------------------------------------
    // Attach Authentication Context
    // --------------------------------------

    req.firebase_user = firebase_user;

    req.user = user;
    console.log("Authentication",req.user)
    req.auth = {
      user_id: firebase_user.uid,
      firebase_uid: firebase_user.uid,
      school_id: user.school_id,
      role: user.role,
    };

    // --------------------------------------
    // Update Last Login
    // --------------------------------------

    await updateUserLastLogin(
      firebase_user.uid
    );

    next();
  } catch (error) {
    console.error(
      "Authentication middleware error:",
      error.message
    );

    return res.status(401).json({
      success: false,
      message:
        "Invalid or expired authentication token",
    });
  }
};