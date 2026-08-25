import express from "express";

import {
  createParent,
  getParents,
  getParent,
  updateParent,
  deleteParent,
  assignStudentToParent,
  removeStudentFromParent,
  getMyChildren
} from "../controllers/parent.controller.js";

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

const parentRoutes = express.Router();

parentRoutes.post(
  "/",
  authenticateJWT,
  requireRoles(ROLES.SCHOOL_ADMIN),
  tenantMiddleware,
  createParent
);

parentRoutes.get(
  "/",
  authenticateJWT,
  requireRoles(ROLES.SCHOOL_ADMIN),
  tenantMiddleware,
  getParents
);

parentRoutes.get(
  "/me/children",
  authenticateJWT,
  requireRoles(ROLES.PARENT),
  tenantMiddleware,
  getMyChildren
);

parentRoutes.get(
  "/:parent_id",
  authenticateJWT,
  requireRoles(ROLES.SCHOOL_ADMIN),
  tenantMiddleware,
  getParent
);

parentRoutes.patch(
  "/:parent_id",
  authenticateJWT,
  requireRoles(ROLES.SCHOOL_ADMIN),
  tenantMiddleware,
  updateParent
);

parentRoutes.delete(
  "/:parent_id",
  authenticateJWT,
  requireRoles(ROLES.SCHOOL_ADMIN),
  tenantMiddleware,
  deleteParent
);

parentRoutes.post(
  "/:parent_id/students",
  authenticateJWT,
  requireRoles(ROLES.SCHOOL_ADMIN),
  tenantMiddleware,
  assignStudentToParent
);

parentRoutes.delete(
  "/:parent_id/students/:student_id",
  authenticateJWT,
  requireRoles(ROLES.SCHOOL_ADMIN),
  tenantMiddleware,
  removeStudentFromParent
);

export default parentRoutes;