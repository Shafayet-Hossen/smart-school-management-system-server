import express from "express";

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
  authorizeRoles,
  authorizePermission,
} from "../middleware/rbac.middleware.js";

import {
  createSchoolUser,
} from "../controllers/user.controller.js";
// import { authorizeRoles } from "../middleware/role.middleware.js";

import {PERMISSIONS,} from "../constants/permissions.js";
import {getStudents,} from "../database/student-query.js";

const router = express.Router();

router.get("/students",authenticate,loadUser,tenantMiddleware,authorizePermission(PERMISSIONS.MANAGE_STUDENTS),
getStudents
);

router.post(
"/",
  authenticate,
  loadUser,
  tenantMiddleware,
  authorizePermission(PERMISSIONS.VIEW_RESULTS),
  getStudents
);

// router.post("/teachers",authenticate,loadUser,authorizeRoles("school_admin"),createTeacher );

router.post("/attendance",authenticate,loadUser,authorizePermission(PERMISSIONS.MARK_ATTENDANCE),
//markAttendance
);

router.post("/chat",authenticate,loadUser,authorizePermission(PERMISSIONS.USE_AI_ASSISTANT),
//chatController
);

router.delete("/users/:id",authenticate,loadUser,authorizeRoles("school_admin"),
//deleteUser
);

export default router;