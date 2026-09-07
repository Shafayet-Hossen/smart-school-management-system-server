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
  // createAttendance, 
  // deleteAttendance, 
  getAttendanceController, 
  getAttendanceSummaryController, 
  // getClassAttendance, 
  // getMyAttendance, 
  // getMyAttendanceSummary, 
  // getStudentAttendance, 
  // updateAttendance 
} from "../controllers/attendance.controller.js";



const attendanceRoutes = express.Router();

attendanceRoutes.post(
  "/",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  // createAttendance
);

attendanceRoutes.post(
    "/face-recognition",
    authenticateJWT,
    requireRoles(
        ROLES.SCHOOL_ADMIN,
        ROLES.TEACHER
    ),
    tenantMiddleware,
    // processFaceAttendance
);

attendanceRoutes.post(
  "/",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN
  ),
  tenantMiddleware,
  // createTeacher
);

attendanceRoutes.get(
  "/",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  getAttendanceController
);

attendanceRoutes.get(
  "/student/:student_id",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  // getStudentAttendance
);

attendanceRoutes.get(
  "/me",
  authenticateJWT,
  requireRoles(
    ROLES.STUDENT
  ),
  tenantMiddleware,
  // getMyAttendance
);

attendanceRoutes.get(
  "/summary",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER,
    ROLES.STUDENT
  ),
  tenantMiddleware,
  getAttendanceSummaryController
);

attendanceRoutes.patch(
  "/:attendance_id",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  // updateAttendance
);

attendanceRoutes.delete(
  "/:attendance_id",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
  ),
  tenantMiddleware,
  // deleteAttendance
);
export default attendanceRoutes;