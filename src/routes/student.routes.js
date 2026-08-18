import express from "express";

import {authenticateJWT,} from "../middleware/jwt.middleware.js";

import {requireRoles,} from "../middleware/rbac.middleware.js";

import {ROLES,} from "../constants/roles.js";

import {
  getStudents, 
  getStudentById, 
  createStudent, 
  updateStudent,
  deleteStudent, 
} from "../controllers/student.controller.js";

import {
  authenticate,
} from "../middleware/auth.middleware.js";

import {
  loadUser,
} from "../middleware/user.middleware.js";

import {
  tenantMiddleware,
} from "../middleware/tenant.middleware.js";

import {
  PERMISSIONS,
} from "../constants/permissions.js";

const studentRoutes = express.Router();

studentRoutes.get(
  "/",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  getStudents
);

studentRoutes.get(
  "/school/students",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  getStudents
);

studentRoutes.get(
  "/:student_id",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  getStudentById,
);

studentRoutes.post(
  "/",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN
  ),
  tenantMiddleware,
  createStudent
);

studentRoutes.put(
  "/:student_id",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN
  ),
  tenantMiddleware,
  updateStudent
)

studentRoutes.delete(
  "/:student_id",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN
  ),
  tenantMiddleware,
  deleteStudent
)
export default studentRoutes;