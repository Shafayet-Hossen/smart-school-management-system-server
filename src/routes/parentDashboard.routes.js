import express from "express";

import {
    getMyChildAttendance,
  getMyChildrenAttendance
} from "../controllers/parentDashboard.controller.js";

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
import { getMyChildAcademicOverview } from "../controllers/parentAcademic.controller.js";
import { getMyChildAssignmentDetails, getMyChildAssignments } from "../controllers/parentAssignemt.controller.js";
import { getMyNotifications } from "../utils/notification.js";



const parentDashboardRoutes = express.Router();

parentDashboardRoutes.get(
  "/attendance",
  authenticateJWT,
  requireRoles(ROLES.PARENT),
  tenantMiddleware,
  getMyChildrenAttendance
);

parentDashboardRoutes.get(
  "/children/:student_id/attendance",
  authenticateJWT,
  requireRoles(ROLES.PARENT),
  tenantMiddleware,
  getMyChildAttendance
);

parentDashboardRoutes.get(
  "/children/:student_id/academic",
  authenticateJWT,
  requireRoles(ROLES.PARENT),
  tenantMiddleware,
  getMyChildAcademicOverview
);

parentDashboardRoutes.get(
  "/children/:student_id/assignments",
  authenticateJWT,
  requireRoles(ROLES.PARENT),
  tenantMiddleware,
  getMyChildAssignments
);

parentDashboardRoutes.get(
  "/children/:student_id/assignments/:assignment_id",
  authenticateJWT,
  requireRoles(ROLES.PARENT),
  tenantMiddleware,
  getMyChildAssignmentDetails
);

parentDashboardRoutes.get(
  "/notifications",
  authenticateJWT,
  requireRoles(ROLES.PARENT),
  tenantMiddleware,
  getMyNotifications
);
export default parentDashboardRoutes;