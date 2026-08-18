import express from "express";

import {
  createSubject,
  getSubjects,
  getSubjectById,
  updateSubject,
  deleteSubject,
} from "../controllers/subject.controller.js";

import { authenticateJWT } from "../middleware/jwt.middleware.js";
import { requireRoles } from "../middleware/rbac.middleware.js";
import { tenantMiddleware } from "../middleware/tenant.middleware.js";

import { ROLES } from "../constants/roles.js";

const subjectRoutes = express.Router();

subjectRoutes.post(
  "/",
  authenticateJWT,
  requireRoles(ROLES.SCHOOL_ADMIN),
  tenantMiddleware,
  createSubject
);

subjectRoutes.get(
  "/",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  getSubjects
);

subjectRoutes.get(
  "/:subject_id",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  getSubjectById
);

subjectRoutes.put(
  "/:subject_id",
  authenticateJWT,
  requireRoles(ROLES.SCHOOL_ADMIN),
  tenantMiddleware,
  updateSubject
);

subjectRoutes.delete(
  "/:subject_id",
  authenticateJWT,
  requireRoles(ROLES.SCHOOL_ADMIN),
  tenantMiddleware,
  deleteSubject
);

export default subjectRoutes;