import express from "express";

import {
  submitAssignment
} from "../controllers/assignmentSubmission.controller.js";

import {
  getAssignmentSubmissions,
  gradeSubmission
} from "../controllers/assignmentSubmission.controller.js";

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

const assignemntSubmissionRoutes = express.Router();

assignemntSubmissionRoutes.post(
  "/:assignment_id/submit",
  authenticateJWT,
  requireRoles(
    ROLES.STUDENT
  ),
  tenantMiddleware,
  submitAssignment
);

assignemntSubmissionRoutes.get(
  "/:assignment_id/submissions",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  getAssignmentSubmissions
);

assignemntSubmissionRoutes.put(
  "/submissions/:submission_id/grade",
  authenticateJWT,
  requireRoles(
    ROLES.SCHOOL_ADMIN,
    ROLES.TEACHER
  ),
  tenantMiddleware,
  gradeSubmission
);

export default assignemntSubmissionRoutes;