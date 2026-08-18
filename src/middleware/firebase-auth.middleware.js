import admin from "../config/firebase-admin.js";

export const verifyFirebaseToken = async (
  req,
  res,
  next
) => {
  try {
    const authorization =
      req.headers.authorization;
      // console.log(req);
      // console.log(req.headers.authorization);
    if (!authorization) {
      return res.status(401).json({
        success: false,
        message: "Authorization header is required",
      });
    }

    if (!authorization.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message:
          "Authorization header must use Bearer token",
      });
    }

    const idToken =
      authorization.split("Bearer ")[1];

    if (!idToken) {
      return res.status(401).json({
        success: false,
        message: "Firebase ID token is missing",
      });
    }

    const decodedToken =
      await admin.verifyIdToken(idToken);

    // console.log("Decoded Token:",decodedToken);

    req.firebaseUser = decodedToken;

    next();
  } catch (error) {
    console.error(
      "Firebase authentication failed:",
      error.message
    );

    return res.status(401).json({
      success: false,
      message: "Invalid or expired Firebase token",
    });
  }
};