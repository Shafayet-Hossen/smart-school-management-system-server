import express from "express";

import {
  getTodayAttendanceSummary,
  getClassAttendanceAnalytics,
  getLowAttendanceStudents,
  getDailyAttendanceAnalytics,
  getSubjectAttendanceAnalytics
} from "../controllers/attendanceAnalytics.controller.js";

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

const attendanceAnalyticsRoutes = express.Router();

attendanceAnalyticsRoutes.get(
  "/today",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  getTodayAttendanceSummary
);

attendanceAnalyticsRoutes.get(
  "/classes",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  getClassAttendanceAnalytics
);

attendanceAnalyticsRoutes.get(
  "/low-attendance",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  getLowAttendanceStudents
);

attendanceAnalyticsRoutes.get(
  "/daily",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  getDailyAttendanceAnalytics
);

attendanceAnalyticsRoutes.get(
  "/subjects",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  getSubjectAttendanceAnalytics
);

export default attendanceAnalyticsRoutes;
