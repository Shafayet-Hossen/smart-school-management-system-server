import express from "express";

import {
  createTeacher,
  getTeachers,
  getTeacherById,
  updateTeacher,
  deleteTeacher,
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
  tenantMiddleware,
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
  "/:teacher_id",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  getTeacherById
);

teacherRoutes.put(
  "/:teacher_id",
  authenticateJWT,
  requireRoles(ROLES.SCHOOL_ADMIN),
  tenantMiddleware,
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