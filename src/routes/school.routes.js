import express from "express";

import {
  authenticateJWT,
} from "../middleware/jwt.middleware.js";

import {
  requireRoles,
} from "../middleware/rbac.middleware.js";

import {
  ROLES,
} from "../constants/roles.js";

import {
  tenantMiddleware,
} from "../middleware/tenant.middleware.js";

import {
  getSchools,
  getSchoolById,
  createSchool,
} from "../controllers/school.controller.js";

const router = express.Router();

router.get(
  "/",
  authenticateJWT,
  requireRoles(
    ROLES.SUPER_ADMIN
  ),
  getSchools
);


router.post(
  "/",
  authenticateJWT,
  requireRoles(
    ROLES.SUPER_ADMIN
  ),
  createSchool
);

export default router;