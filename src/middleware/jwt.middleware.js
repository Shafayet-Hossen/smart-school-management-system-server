import { verifyAccessToken } from "../services/jwt.services.js";
import admin from "../config/firebase-admin.js";
import jwt from "jsonwebtoken";
import { getDb } from "../database/mongodb.js";

export const authenticateJWT = async (
  req,
  res,
  next
) => {
  try {
    const authorization =
      req.headers.authorization;
    // console.log("Authorization headerJWT:", req.headers);
    const db = getDb();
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

    const token =
      authorization
        .substring(7)
        .trim();
    // console.log(token)


    if (!token) {
      return res.status(401).json({
        success: false,
        message:
          "JWT token is missing",
      });
    }

    const decoded = jwt.decode(token, { complete: true }) || {};
    const alg = decoded.header?.alg;
    const iss = decoded.payload?.iss;

    let payload;

    const looksLikeFirebase =
      typeof alg === "string" && alg.startsWith("RS") || (typeof iss === "string" && iss.includes("securetoken.google.com"))

    const result = async (obj) => {
      const query = { firebase_uid: obj.uid }
      const res = await db.collection("users").findOne(query);
      return res;
    }

    // console.log("response",res);

    if (looksLikeFirebase) {
      payload = await admin.verifyIdToken(token);
      console.log("payload", payload)
      const userObj = await result(payload);
      payload.school_id = userObj.school_id;
      payload.role = userObj.role;
      payload.user_id = userObj.user_id;
      payload.first_name = userObj.first_name;
      payload.last_name = userObj.last_name;

      console.log("userObj:", userObj);

      // console.log("Payload:",payload);
      req.auth = {
        firebase_uid: payload.uid,
        user_id: payload.user_id ?? payload.sub,
        school_id: payload.school_id ?? payload.schoolId ?? null,
        role: payload.role ?? payload.roles ?? null,
        email: payload.email ?? null,
        first_name: payload.first_name ?? null,
        last_name: payload.last_name ?? null,
      };

      req.jwt = payload;
    } else {
      payload = verifyAccessToken(token);
      const userObj = await result(payload);
      payload.school_id = userObj.school_id;
      payload.role = userObj.role;
      payload.email = userObj.email;
      payload.first_name = userObj.first_name;
      payload.last_name = userObj.last_name;

      // console.log("userObject",userObj)
      // console.log("payload",payload)

      req.auth = {
        firebase_uid: userObj.firebase_uid,
        user_id: payload.user_id ?? payload.sub ?? null,
        school_id: payload.school_id ?? payload.schoolId ?? null,
        role: payload.role ?? null,
        email: payload.email ?? null,
        first_name: payload.first_name ?? null,
        last_name: payload.last_name ?? null,
      };

      console.log("req.auth",req.auth)
      console.log("jwt types", req.auth)
      req.jwt = payload;
    }

    // const payload =
    //   verifyAccessToken(token);
    // console.log(payload);
    // req.auth = {
    //   userId: payload.user_id,
    //   schoolId: payload.school_id,
    //   role: payload.role,
    // };

    // req.jwt = payload;

    return next();
  } catch (error) {
    console.error("JWT authentication error:", error);
    console.error("Error name:", error.name);
    console.error("Error message:", error.message);

    return res.status(401).json({
      success: false,
      message: error.message,
      error: error.name,
    });
  }
};