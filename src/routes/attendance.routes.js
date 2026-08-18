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

// import {
//   getTeachers,
//   getTeacherById,
//   createTeacher,
// } from "../controllers/teacher.controller.js";

const router = express.Router();

router.post(
  "/",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  markAttendance
);

router.post(
    "/face-recognition",
    authenticateJWT,
    requireRoles(
        ROLES.SCHOOL_ADMIN,
        ROLES.TEACHER
    ),
    tenantMiddleware,
    processFaceAttendance
);

router.post(
  "/",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN
  ),
  tenantMiddleware,
  createTeacher
);

// router.patch(
//   "/:studentId",
//   authenticateJWT,
//   requireRoles(
//     ROLES.SCHOOL_ADMIN
//   ),
//   tenantMiddleware,
//   updateStudent
// )

export default router;