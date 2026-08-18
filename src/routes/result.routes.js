import express from "express";

import {
  createExamResult,
  getExamResults,
  getExamResultById,
  updateExamResult,
  getStudentResults
} from "../controllers/result.controller.js";

import { authenticateJWT } from "../middleware/jwt.middleware.js";
import { requireRoles } from "../middleware/rbac.middleware.js";
import { tenantMiddleware } from "../middleware/tenant.middleware.js";

import { ROLES } from "../constants/roles.js";

const resultRoutes = express.Router();

resultRoutes.post(
  "/exams/:exam_id/results",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  createExamResult
);

resultRoutes.get(
  "/exams/:exam_id/results",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  getExamResults
);

resultRoutes.get(
  "/:result_id",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  getExamResultById
);

resultRoutes.get(
  "/student/:student_id",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  getStudentResults
);

resultRoutes.put(
  "/:result_id",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  updateExamResult
);

export default resultRoutes;