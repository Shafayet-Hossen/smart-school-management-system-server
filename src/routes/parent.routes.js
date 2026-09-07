import express from "express";

import {
  // updateParent,
  // assignStudentToParent,
  // removeStudentFromParent,
  // getMyChildren,
  createParentController,
  getParentsController,
  getParentByIdController,
  deleteParentController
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
  createParentController
);

parentRoutes.get(
  "/",
  authenticateJWT,
  requireRoles(ROLES.SCHOOL_ADMIN),
  tenantMiddleware,
  getParentsController
);

parentRoutes.get(
  "/me/children",
  authenticateJWT,
  requireRoles(ROLES.PARENT),
  tenantMiddleware,
  // getMyChildren
);

parentRoutes.get(
  "/:parentId",
  authenticateJWT,
  requireRoles(ROLES.SCHOOL_ADMIN),
  tenantMiddleware,
  getParentByIdController
);

parentRoutes.patch(
  "/:parentId",
  authenticateJWT,
  requireRoles(ROLES.SCHOOL_ADMIN),
  tenantMiddleware,
  // updateParent
);

parentRoutes.delete(
  "/:parentId",
  authenticateJWT,
  requireRoles(ROLES.SCHOOL_ADMIN),
  tenantMiddleware,
  deleteParentController
);

parentRoutes.post(
  "/:parentId/students",
  authenticateJWT,
  requireRoles(ROLES.SCHOOL_ADMIN),
  tenantMiddleware,
  // assignStudentToParent
);

parentRoutes.delete(
  "/:parentId/students/:studentId",
  authenticateJWT,
  requireRoles(ROLES.SCHOOL_ADMIN),
  tenantMiddleware,
  // removeStudentFromParent
);

export default parentRoutes;