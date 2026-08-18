import {
  provisionUser,
} from "../services/user-provisioning.service.js";

export const createSchoolUser = async (
  req,
  res
) => {
  try {
    const {
      email,
      password,
      fullName,
      phone,
      role,
    } = req.body;

    if (
      !email ||
      !password ||
      !fullName ||
      !role
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Email, password, full name and role are required",
      });
    }

    const allowedRoles = [
      "teacher",
      "student",
      "parent",
    ];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role",
      });
    }

    const user = await provisionUser({
      email,
      password,
      fullName,
      phone,
      role,
      schoolId: req.schoolId,
    });

    return res.status(201).json({
      success: true,
      message: "User created successfully",
      data: {
        id: user._id,
        firebase_uid: user.firebase_uid,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        school_id: user.school_id,
      },
    });
  } catch (error) {
    console.error(
      "Create school user error:",
      error.message
    );

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};