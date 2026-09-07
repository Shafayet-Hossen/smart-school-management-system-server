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

authRoutes.post(
  "/school_admin/complete",     
    authenticateReg, 
    schoolAdminRegistrationController
  );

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


authRoutes.post(
          "/login", 
          authenticateJWT, 
          loginWithFirebase
);





export default authRoutes;