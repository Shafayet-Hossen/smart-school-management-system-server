import express from "express";

import {
  createTeacher,
  getTeachers,
  getTeacherById,
  updateTeacher,
  deleteTeacher,
  getTeacherClassesController,
  getTeacherStudentsController,
  getTeacherAssignmentsController,
  createTeacherAssignmentController,
} from "../controllers/teacher.controller.js";

import { authenticateJWT } from "../middleware/jwt.middleware.js";
import { requireRoles } from "../middleware/rbac.middleware.js";
import { tenantMiddleware } from "../middleware/tenant.middleware.js";

import { ROLES } from "../constants/roles.js";

const teacherRoutes = express.Router();

teacherRoutes.post(
  "/",
  authenticateJWT,
  requireRoles(ROLES.SCHOOL_ADMIN),
  // tenantMiddleware,
  createTeacher
);

teacherRoutes.get(
  "/",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  getTeachers
);

teacherRoutes.get(
  "/classes",
  authenticateJWT,
  requireRoles(
    ROLES.TEACHER
  ),
  tenantMiddleware,
  getTeacherClassesController
);

teacherRoutes.get(
  "/students",
  authenticateJWT,
  requireRoles(
    ROLES.TEACHER
  ),
  tenantMiddleware,
  getTeacherStudentsController
);

teacherRoutes.get(
  "/assignments",
  authenticateJWT,
  requireRoles(
    ROLES.TEACHER
  ),
  tenantMiddleware,
  getTeacherAssignmentsController
);

teacherRoutes.post(
  "/assignment",
  authenticateJWT,
  requireRoles(
    ROLES.TEACHER
  ),
  tenantMiddleware,
  createTeacherAssignmentController
);

teacherRoutes.get(
  "/:teacherId",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  getTeacherById
);

teacherRoutes.put(
  "/:teacherId",
  authenticateJWT,
  requireRoles(ROLES.SCHOOL_ADMIN),
  updateTeacher
);

teacherRoutes.delete(
  "/:teacherId",
  authenticateJWT,
  requireRoles(ROLES.SCHOOL_ADMIN),
  tenantMiddleware,
  deleteTeacher
);

export default teacherRoutes;