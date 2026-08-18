import express from "express";

import {
  authenticateJWT,
} from "../middleware/jwt.middleware.js";

import {
  requireSuperAdmin,
  requireSchoolAdmin,
  requireTeacher,
  requireStudent,
  requireParent,
} from "../middleware/role.middleware.js";

import {
  superAdminTest,
  schoolAdminTest,
  teacherTest,
  studentTest,
  parentTest,
} from "../controllers/rbac-test.controller.js";

const rabcTestRoutes = express.Router();

rabcTestRoutes.get(
  "/super-admin",
  authenticateJWT,
  requireSuperAdmin,
  superAdminTest
);

rabcTestRoutes.get(
  "/school-admin",
  authenticateJWT,
  requireSchoolAdmin,
  schoolAdminTest
);

rabcTestRoutes.get(
  "/teacher",
  authenticateJWT,
  requireTeacher,
  teacherTest
);

rabcTestRoutes.get(
  "/student",
  authenticateJWT,
  requireStudent,
  studentTest
);

rabcTestRoutes.get(
  "/parent",
  authenticateJWT,
  requireParent,
  parentTest
);

export default rabcTestRoutes;