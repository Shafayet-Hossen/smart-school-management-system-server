import express from "express";

import {
    getProfileController,
} from "../controllers/profile.controller.js";

import { authenticateJWT } from "../middleware/jwt.middleware.js";


const profileRoutes = express.Router();


/*
|--------------------------------------------------------------------------
| GET /api/profile
|--------------------------------------------------------------------------
*/

profileRoutes.get(
    "/",
    authenticateJWT,
    getProfileController
);


export default profileRoutes;

