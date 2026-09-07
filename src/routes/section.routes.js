import express from "express";

import { authenticateJWT } from "../middleware/jwt.middleware.js";
import { requireRoles } from "../middleware/rbac.middleware.js";
import { ROLES } from "../constants/roles.js";
import { tenantMiddleware } from "../middleware/tenant.middleware.js";
import { createSectionController, getSectionsByClassController } from "../controllers/section.controller.js";

const sectionRoutes = express.Router();

sectionRoutes.post(
    "/classes/:classId",
    authenticateJWT,
    requireRoles(
        ROLES.SCHOOL_ADMIN
    ),
    tenantMiddleware,
    createSectionController
);

sectionRoutes.get(
    "/classes/:class_code",
    authenticateJWT,
    requireRoles(
        ROLES.SCHOOL_ADMIN
    ),
    tenantMiddleware,
    getSectionsByClassController
);

export default sectionRoutes;