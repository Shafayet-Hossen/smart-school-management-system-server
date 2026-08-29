import {
  provisionUser,
} from "../services/user-provisioning.service.js";
import { generateAccessToken } from "../services/jwt.services.js";

import { schoolAdminRegistrationService } from "../services/schoolAdminRegistrationService.js";
import { teacherRegistrationService } from "../services/teacherRegistrationService.js";
import { studentRegistrationService } from "../services/studentRegistrationService.js";
import { parentRegistrationService } from "../services/parentRegistrationService.js";



export const provisionCurrentUser = async (req, res) => {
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

export const loginWithFirebase = async (req, res) => {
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


export const schoolAdminRegistrationController = async (req, res) => {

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

export const teacherRegistrationController = async (req, res) => {

  try {

    /*
    |--------------------------------------------------------------------------
    | Firebase identity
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
    | Email verification
    |--------------------------------------------------------------------------
    */

    if (
      !firebase_user.email_verified
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Please verify your email address before completing registration.",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | Registration service
    |--------------------------------------------------------------------------
    */

    const result =
      await teacherRegistrationService({
        firebase_user,
        registrationData:
          req.body,
      });

    return res.status(201).json({
      success: true,
      message:
        "Teacher registration completed successfully.",
      data: result,
    });

  } catch (error) {

    console.error(
      "Teacher registration error:",
      error
    );

    /*
    |--------------------------------------------------------------------------
    | Known application errors
    |--------------------------------------------------------------------------
    */

    if (
      error.code ===
      "SCHOOL_NOT_FOUND"
    ) {
      return res.status(404).json({
        success: false,
        message:
          "Selected school was not found.",
      });
    }

    if (
      error.code ===
      "USER_ALREADY_EXISTS"
    ) {
      return res.status(409).json({
        success: false,
        message:
          "A user account already exists for this Firebase account.",
      });
    }

    if (
      error.code ===
      "EMAIL_ALREADY_EXISTS"
    ) {
      return res.status(409).json({
        success: false,
        message:
          "A user account already exists with this email address.",
      });
    }

    if (
      error.code ===
      "REGISTRATION_ALREADY_COMPLETED"
    ) {
      return res.status(409).json({
        success: false,
        message:
          "Teacher registration has already been completed.",
      });
    }

    if (
      error.code ===
      "INVALID_ROLE"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid registration role.",
      });
    }

    if (
      error.code ===
      "INVALID_DATA"
    ) {
      return res.status(400).json({
        success: false,
        message:
          error.message ||
          "Invalid registration data.",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | Unknown error
    |--------------------------------------------------------------------------
    */

    return res.status(500).json({
      success: false,
      message:
        "Unable to complete teacher registration.",
    });
  }
};

export const studentRegistrationController = async (
  req,
  res
) => {

  try {

    const firebaseUser =
      req.firebase_user;


    if (!firebaseUser?.uid) {

      return res.status(401).json({

        success: false,

        message:
          "Firebase authentication is required.",

      });

    }


    /*
    |--------------------------------------------------------------------------
    | Email Verification
    |--------------------------------------------------------------------------
    */

    if (
      firebaseUser.email_verified !== true
    ) {

      return res.status(403).json({

        success: false,

        message:
          "Please verify your email address before completing registration.",

      });

    }


    /*
    |--------------------------------------------------------------------------
    | Request Body
    |--------------------------------------------------------------------------
    */

    const registrationData =
      req.body;


    /*
    |--------------------------------------------------------------------------
    | Call Service
    |--------------------------------------------------------------------------
    */

    const result =
      await studentRegistrationService({

        registrationData,

        firebaseUser,

      });


    /*
    |--------------------------------------------------------------------------
    | Response
    |--------------------------------------------------------------------------
    */

    return res.status(201).json({

      success: true,

      message:
        "Student registration request submitted successfully.",

      user_id:
        result.user_id,

      student_id:
        result.student_id,

      status:
        result.status,

    });


  } catch (error) {

    console.error(
      "Student registration error:",
      error
    );


    /*
    |--------------------------------------------------------------------------
    | Known Application Error
    |--------------------------------------------------------------------------
    */

    if (error.statusCode) {

      return res.status(
        error.statusCode
      ).json({

        success: false,

        message:
          error.message,

      });

    }


    /*
    |--------------------------------------------------------------------------
    | Duplicate Key
    |--------------------------------------------------------------------------
    */

    if (error.code === 11000) {

      return res.status(409).json({

        success: false,

        message:
          "A student registration already exists for this account.",

      });

    }


    /*
    |--------------------------------------------------------------------------
    | Unknown Error
    |--------------------------------------------------------------------------
    */

    return res.status(500).json({

      success: false,

      message:
        "Unable to complete student registration.",

    });

  }

};

export const parentRegistrationController = async (
    req,
    res
) => {

    try {

        if (!req.firebase_user) {

            return res.status(401).json({
                success: false,
                message: "Authentication required.",
            });

        }


        /*
        |--------------------------------------------------------------------------
        | Registration Data
        |--------------------------------------------------------------------------
        */

        const result =
            await parentRegistrationService({
                firebaseUser: req.firebase_user,
                data: req.body,
            });


        return res.status(201).json({

            success: true,

            message:
                "Parent registration completed successfully.",

            data: result,

        });


    } catch (error) {

        console.error(
            "Parent registration error:",
            error
        );


        /*
        |--------------------------------------------------------------------------
        | Known Errors
        |--------------------------------------------------------------------------
        */

        if (error.code === "PARENT_ALREADY_EXISTS") {

            return res.status(409).json({

                success: false,

                message:
                    "A parent account already exists for this Firebase account.",

            });

        }


        if (error.code === "SCHOOL_NOT_FOUND") {

            return res.status(404).json({

                success: false,

                message:
                    "Selected school was not found.",

            });

        }


        if (error.code === "STUDENT_NOT_FOUND") {

            return res.status(404).json({

                success: false,

                message:
                    "Selected student was not found.",

            });

        }


        if (error.code === "REQUEST_ALREADY_EXISTS") {

            return res.status(409).json({

                success: false,

                message:
                    "A connection request for this student already exists.",

            });

        }


        /*
        |--------------------------------------------------------------------------
        | Generic Error
        |--------------------------------------------------------------------------
        */

        return res.status(500).json({

            success: false,

            message:
                "Unable to complete parent registration.",

        });

    }

};