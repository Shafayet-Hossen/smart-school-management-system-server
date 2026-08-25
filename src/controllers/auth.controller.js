import {
  provisionUser,
} from "../services/user-provisioning.service.js";
import { generateAccessToken } from "../services/jwt.services.js";

import { schoolAdminRegistrationService } from "../services/schoolAdminRegistrationService.js";


export const provisionCurrentUser =
  async (req, res) => {
    try {
      // ------------------------------------
      // Firebase identity comes from
      // authentication middleware.
      // ------------------------------------

      const firebaseUser =
        req.firebaseUser;
      console.log("auth.controller: firebaseUser:", firebaseUser)

      if (!firebaseUser) {
        return res.status(401).json({
          success: false,
          message:
            "Authenticated Firebase user not found",
        });
      }

      /*
       * IMPORTANT:
       *
       * Do not allow the client to decide
       * school_id or privileged role here.
       *
       * For this development step, these
       * values are intentionally taken from
       * controlled server-side configuration.
       *
       * Later, this will be replaced by:
       *
       * School invitation
       * School registration
       * Admin provisioning
       * Subscription rules
       */
      const schoolCount = await db
        .collection("schools")
        .countDocuments();

      const school_id =
        `TCH-${String(schoolCount + 1).padStart(4, "0")}`;

      // const school_id =
      //   process.env.DEFAULT_PROVISIONING_SCHOOL_ID;

      // const role =
      //   process.env.DEFAULT_PROVISIONING_ROLE ||
      //   "student";

      // const fullName =
      //   req.body?.full_name ||
      //   firebaseUser.name ||
      //   "";

      if (!school_id) {
        return res.status(500).json({
          success: false,
          message:
            "Default provisioning school is not configured",
        });
      }

      const result =
        await provisionUser({
          firebaseUser,
          school_id,
          role,
          fullName,
        });

      return res.status(
        result.created ? 201 : 200
      ).json({
        success: true,
        created: result.created,
        message: result.created
          ? "Application user created successfully"
          : "Application user already exists",
        user: {
          user_id:
            result.user.user_id,
          firebase_uid:
            result.user.firebase_uid,
          email:
            result.user.email,
          full_name:
            result.user.full_name,
          school_id:
            result.user.school_id,
          role:
            result.user.role,
          status:
            result.user.status,
        },
      });
    } catch (error) {
      console.error(
        "User provisioning failed:",
        error.message
      );

      return res.status(500).json({
        success: false,
        message:
          "User provisioning failed",
      });
    }
  };

export const loginWithFirebase =
  async (req, res) => {
    try {
      const user = req.user;

      if (!user) {
        return res.status(401).json({
          success: false,
          message:
            "Application user not found",
        });
      }

      const accessToken =
        generateAccessToken({
          user_id: req.auth.user_id,
          school_id: req.auth.school_id,
          role: req.auth.role,
        });

      return res.status(200).json({
        success: true,
        message:
          "Application login successful",

        access_token: accessToken,

        token_type: "Bearer",

        expires_in:
          process.env.JWT_EXPIRES_IN ||
          "1d",

        user: {
          user_id:
            req.auth.user_id,

          email:
            user.email,

          first_name:
            user.first_name,

          school_id:
            user.school_id,

          role:
            user.role,

          status:
            user.status,
        },
      });
    } catch (error) {
      console.error(
        "JWT login failed:",
        error.message
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to generate application token",
      });
    }
  };


export const schoolAdminRegistrationController =
  async (req, res) => {

    try {

      /*
      |--------------------------------------------------------------------------
      | Firebase User
      |--------------------------------------------------------------------------
      */

      const firebase_user =
        req.firebase_user;


      if (!firebase_user) {

        return res.status(401).json({
          success: false,
          message:
            "Firebase authentication is required.",
        });

      }


      /*
      |--------------------------------------------------------------------------
      | Make Sure Email Is Verified
      |--------------------------------------------------------------------------
      */

      if (!firebase_user.email_verified) {

        return res.status(403).json({
          success: false,
          message:
            "Please verify your email before completing registration.",
        });

      }


      /*
      |--------------------------------------------------------------------------
      | Request Body
      |--------------------------------------------------------------------------
      */

      const data = req.body;


      /*
      |--------------------------------------------------------------------------
      | Required Fields
      |--------------------------------------------------------------------------
      */

      const requiredFields = [
        "first_name",
        "last_name",
        "school_name",
      ];


      for (const field of requiredFields) {

        if (
          !data[field] ||
          String(data[field]).trim() === ""
        ) {

          return res.status(400).json({

            success: false,

            message:
              `${field} is required.`,

          });

        }

      }


      /*
      |--------------------------------------------------------------------------
      | Complete Registration
      |--------------------------------------------------------------------------
      */

      const result =
        await schoolAdminRegistrationService({
          firebase_user,
          data,
        });


      /*
      |--------------------------------------------------------------------------
      | Response
      |--------------------------------------------------------------------------
      */

      return res.status(201).json({

        success: true,

        message:
          "School Admin registration completed successfully.",

        data: result,

      });


    } catch (error) {

      console.error(
        "School Admin registration error:",
        error
      );


      return res.status(400).json({

        success: false,

        message:
          error.message ||
          "Unable to complete School Admin registration.",

      });

    }

  };