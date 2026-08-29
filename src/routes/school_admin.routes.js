import express from "express";
import { authenticateJWT } from "../middleware/jwt.middleware.js";
import { requireRoles } from "../middleware/rbac.middleware.js";
import { approveParentRequestController, approveStudentRequestController, approveTeacherRequestController, getParentRequestsController, getStudentRequestsController, getTeacherRequestsController, rejectParentRequestController, rejectStudentRequestController, rejectTeacherRequestController } from "../controllers/school_admin.controller.js";
import { ROLES } from "../constants/roles.js";


const schoolAdminRoutes = express.Router();

//Teachers requests, approved, rejected apis

schoolAdminRoutes.get(
    "/requests/teachers",
    authenticateJWT,
    requireRoles(ROLES.SCHOOL_ADMIN),
    getTeacherRequestsController
);


schoolAdminRoutes.patch(
    "/requests/teachers/:requestId/approve",
    authenticateJWT,
    requireRoles(ROLES.SCHOOL_ADMIN),
    approveTeacherRequestController
);


schoolAdminRoutes.patch(
    "/requests/teachers/:requestId/reject",
    authenticateJWT,
    requireRoles(ROLES.SCHOOL_ADMIN),
    rejectTeacherRequestController
);

//Parents requests, rejected, approved apis
schoolAdminRoutes.get(
    "/requests/parents",
    authenticateJWT,
    requireRoles(ROLES.SCHOOL_ADMIN),
    getParentRequestsController
);


schoolAdminRoutes.patch(
    "/requests/parents/:requestId/approve",
    authenticateJWT,
    requireRoles(ROLES.SCHOOL_ADMIN),
    approveParentRequestController
);


schoolAdminRoutes.patch(
    "/requests/parents/:requestId/reject",
    authenticateJWT,
    requireRoles(ROLES.SCHOOL_ADMIN),
    rejectParentRequestController
);

//Students requests, rejected, approved apis
schoolAdminRoutes.get(
    "/requests/students",
    authenticateJWT,
    requireRoles(ROLES.SCHOOL_ADMIN),
    getStudentRequestsController
);


schoolAdminRoutes.patch(
    "/requests/students/:requestId/approve",
    authenticateJWT,
    requireRoles(ROLES.SCHOOL_ADMIN),
    approveStudentRequestController
);


schoolAdminRoutes.patch(
    "/requests/students/:requestId/reject",
    authenticateJWT,
    requireRoles(ROLES.SCHOOL_ADMIN),
    rejectStudentRequestController
);
export default schoolAdminRoutes;