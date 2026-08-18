import express from "express";

import {
  createClassSubject,
  getClassSubjects,
  getClassSubjectById,
  updateClassSubject,
  deleteClassSubject
} from "../controllers/classSubject.controller.js";

import { authenticateJWT } from "../middleware/jwt.middleware.js";
import { requireRoles } from "../middleware/rbac.middleware.js";
import { tenantMiddleware } from "../middleware/tenant.middleware.js";

import { ROLES } from "../constants/roles.js";

const classSubjectRoutes = express.Router();

classSubjectRoutes.post(
  "/",
  authenticateJWT,
  requireRoles(ROLES.SCHOOL_ADMIN),
  tenantMiddleware,
  createClassSubject
);

classSubjectRoutes.get(
  "/",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  getClassSubjects
);

classSubjectRoutes.get(
  "/:class_subject_id",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  getClassSubjectById
);

classSubjectRoutes.put(
  "/:class_subject_id",
  authenticateJWT,
  requireRoles(ROLES.SCHOOL_ADMIN),
  tenantMiddleware,
  updateClassSubject
);

classSubjectRoutes.delete(
  "/:class_subject_id",
  authenticateJWT,
  requireRoles(ROLES.SCHOOL_ADMIN),
  tenantMiddleware,
  deleteClassSubject
);

export default classSubjectRoutes;