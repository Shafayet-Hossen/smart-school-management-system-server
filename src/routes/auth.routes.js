import express from "express";
import {
  authenticate,
} from "../middleware/auth.middleware.js";
import { parentRegistrationController, provisionCurrentUser, schoolAdminRegistrationController, studentRegistrationController, teacherRegistrationController } from "../controllers/auth.controller.js";
import { loginWithFirebase } from "../controllers/auth.controller.js";
import { authenticateJWT } from "../middleware/jwt.middleware.js";
import { authenticateReg } from "../middleware/auth.register.middleware.js";
import { getClassSectionsController, getSchoolClassesController, searchSchoolsController } from "../controllers/schools.controller.js";
const authRoutes = express.Router();

/**
 * Get current authenticated user.
 */
authRoutes.get(
  "/me",
  authenticate,
  async (req, res) => {
    res.status(200).json({
      success: true,
      message:
        "Authentication successful",
      user: {
        user_id: req.user.user_id,
        firebase_uid:
          req.user.firebase_uid,
        email: req.user.email,
        full_name:
          req.user.full_name,
        school_id:
          req.user.school_id,
        role: req.user.role,
        status:
          req.user.status,
      },
    });
  }
);

authRoutes.get("/jwt-test",
  authenticateJWT,
  async (req, res) => {
    return res.status(200).json({
      success: true,
      message: "JWT authentication successful",

      auth: {
        user_id:
          req.auth.userId,

        school_id:
          req.auth.schoolId,

        role:
          req.auth.role,
      },
    });
  }
);

authRoutes.get("/schools/search",
    searchSchoolsController
)

authRoutes.get(
    "/schools/:schoolId/classes",
    getSchoolClassesController
);

authRoutes.get(
    "/classes/:classId/sections",
    getClassSectionsController
);

authRoutes.post("/school_admin/complete",     
    authenticateReg, 
    schoolAdminRegistrationController);

authRoutes.post(
    "/register/teacher",
    authenticateReg,
    teacherRegistrationController
);

authRoutes.post(
    "/register/student",
    authenticateReg,
    studentRegistrationController
);

authRoutes.post(
    "/register/parent",
    authenticateReg,
    parentRegistrationController
);


authRoutes.post("/login", authenticate, loginWithFirebase);





export default authRoutes;