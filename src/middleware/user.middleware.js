import { getDb } from "../database/mongodb.js";

export const loadUser = async (
  req,
  res,
  next
) => {
  try {
    if (!req.auth?.uid) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const db = getDb();

    const user =
      await db.collection("users").findOne({
        firebase_uid: req.auth.uid,
      });

    if (!user) {
      return res.status(404).json({
        success: false,
        message:
          "User profile not found",
      });
    }

    if (user.status !== "active") {
      return res.status(403).json({
        success: false,
        message:
          "User account is inactive",
      });
    }

    req.user = user;

    next();
  } catch (error) {
    console.error(
      "User loading error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to load user profile",
    });
  }
};