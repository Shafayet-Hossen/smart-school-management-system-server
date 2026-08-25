import express from "express";

import {
  getStudentProfile,
  getStudentDashboard,
  getStudentAssignments,
  getStudentAssignmentById,
  getStudentResults
} from "../controllers/studentDashboard.controller.js";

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

const studentDashboardRoutes = express.Router();

studentDashboardRoutes.get(
  "/profile",
  authenticateJWT,
  requireRoles(ROLES.STUDENT),
  tenantMiddleware,
  getStudentProfile
);

studentDashboardRoutes.get(
  "/dashboard",
  authenticateJWT,
  requireRoles(ROLES.STUDENT),
  tenantMiddleware,
  getStudentDashboard
);

studentDashboardRoutes.get(
  "/assignments",
  authenticateJWT,
  requireRoles(ROLES.STUDENT),
  tenantMiddleware,
  getStudentAssignments
);

studentDashboardRoutes.get(
  "/assignments/:assignment_id",
  authenticateJWT,
  requireRoles(ROLES.STUDENT),
  tenantMiddleware,
  getStudentAssignmentById
);

studentDashboardRoutes.get(
  "/results",
  authenticateJWT,
  requireRoles(ROLES.STUDENT),
  tenantMiddleware,
  getStudentResults
);
export default studentDashboardRoutes;
