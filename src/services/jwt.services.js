import jwt from "jsonwebtoken";

import {
  JWT_SECRET,
  JWT_EXPIRES_IN,
} from "../config/jwt.js";

/**
 * Generate application JWT.
 */
export const generateAccessToken = ({
  user_id,
  school_id,
  role,
}) => {
  const payload = {
    user_id: user_id,
    school_id: school_id,
    role,
  };

  return jwt.sign(
    payload,
    JWT_SECRET,
    {
      algorithm:"HS256",
      expiresIn: JWT_EXPIRES_IN,
      issuer: "smart-school-saas",
      audience: "smart-school-client",
    }
  );
};

/**
 * Verify application JWT.
 */
export const verifyAccessToken = (
  token
) => {
  // console.log("JWT Success")
  return jwt.verify(
    token,
    JWT_SECRET,
    {
      algorithms: ["HS256"],
      issuer: "smart-school-saas",
      audience: "smart-school-client",
    }
  );
};