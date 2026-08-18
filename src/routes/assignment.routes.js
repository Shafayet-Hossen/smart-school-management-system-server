import express from "express";

import {
  createAssignment,
  getAssignments,
  getAssignmentById,
  updateAssignment
} from "../controllers/assignment.controller.js";

import {
  authenticateJWT
} from "../middleware/jwt.middleware.js";

import {
  requireRoles
} from "../middleware/rbac.middleware.js";

import {
  tenantMiddleware
} from "../middleware/tenant.middleware.js";

import { ROLES } from "../constants/roles.js";

const assignmentRoutes = express.Router();

assignmentRoutes.post(
  "/",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  createAssignment
);

assignmentRoutes.get(
  "/",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  getAssignments
);

assignmentRoutes.get(
  "/:assignment_id",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  getAssignmentById
);

assignmentRoutes.put(
  "/:assignment_id",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  updateAssignment
);

export default assignmentRoutes;
