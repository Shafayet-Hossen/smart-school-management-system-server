import { ObjectId } from "mongodb";
import { getDb } from "../database/mongodb.js";

export const getStudentById = async (req, res) => {
  try {
    const db = getDb();

    const { studentId } = req.params;
    console.log("student_params:", studentId);

    if(!studentId){
      return res.status(400).json({
        success: false,
        message: "Student ID is required",
      });
    }

    // Validate MongoDB ObjectId
    if (!ObjectId.isValid(studentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID",
      });
    }

    // Multi-tenant protection
    const student = await db
      .collection("students")
      .findOne({
        _id: new ObjectId(studentId),
        school_id: req.auth.school_id,
        status: "active",
      });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    console.error(
      "Get student by ID error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch student",
    });
  }
};

const generateStudentId = () => {
  return `STU-${Date.now()}`;
};

export const createStudent = async (req, res) => {
  try {
    const db = getDb();

    const {
      first_name,
      last_name,
      email,
      phone,
      date_of_birth,
      gender,
      roll_number,
      class_code,
      guardian_name,
      guardian_phone,
      address,
      status,
      section_id,
      student_id,

    } = req.body;

    // Validate required fields
    if (!first_name || !last_name) {
      return res.status(400).json({
        success: false,
        message: "First name and last name are required",
      });
    }

    // school_id comes from authenticated JWT
    const school_id = req.auth.school_id;
    // console.log("school_id:", school_id);
    const student = {
      student_id: generateStudentId(),
      school_id,
      roll_number: roll_number?.trim() || null,
      first_name: first_name.trim(),
      last_name: last_name.trim(),

      email: email?.trim().toLowerCase() || null,
      phone: phone?.trim() || null,

      date_of_birth: date_of_birth || null,
      gender: gender || null,

      class_code: class_code || null,
      section_id: section_id || null,

      guardian_name: guardian_name || null,
      guardian_phone: guardian_phone  || null,
      address: address?.trim() || null,
      student_id: student_id || null,
      status: status || "active",

      created_at: new Date(),
      updated_at: new Date(),
    };

    const result = await db
      .collection("students")
      .insertOne(student);

    return res.status(201).json({
      success: true,
      message: "Student created successfully",
      data: {
        _id: result.insertedId,
        ...student,
      },
    });

  } catch (error) {
    console.error("Create student error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create student",
    });
  }
};

export const getStudents = async (req, res) => {
  try {
    const db = getDb();

    const filter = {
      school_id: req.auth.school_id,
      status : "active",
    }
    if(req.query.search) {
      filter.$or = [
        { first_name: {
           $regex: req.query.search, 
           $options: "i" } 
        },
        { last_name: { 
          $regex: req.query.search, 
          $options: "i" } 
        },
        { email: { 
          $regex: req.query.search, 
          $options: "i" } 
        },
      ]
    }

    const students = await db
      .collection("students")
      .find(filter)
      .sort({
        created_at: -1,
      })
      .toArray();

    return res.status(200).json({
      success: true,
      count: students.length,
      data: students,
    });

  } catch (error) {
    console.error("Get students error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve students",
    });
  }
};

export const updateStudent = async (req, res) => {
  try {
    const db = getDb();

    const { student_id } = req.params;

    if (!student_id) {
      return res.status(400).json({
        success: false,
        message: "Student ID is required",
      });
    }

    const {
      first_name,
      last_name,
      email,
      phone,
      date_of_birth,
      gender,
      class_id,
      guardian,
      status,
    } = req.body;

    const updateData = {};

    if (first_name !== undefined) {
      updateData.first_name = first_name.trim();
    }

    if (last_name !== undefined) {
      updateData.last_name = last_name.trim();
    }

    if (email !== undefined) {
      updateData.email = email.trim().toLowerCase();
    }

    if (phone !== undefined) {
      updateData.phone = phone.trim();
    }

    if (date_of_birth !== undefined) {
      updateData.date_of_birth = date_of_birth;
    }

    if (gender !== undefined) {
      updateData.gender = gender;
    }

    if (class_id !== undefined) {
      updateData.class_id = class_id;
    }

    if (guardian !== undefined) {
      updateData.guardian = guardian;
    }

    if (status !== undefined) {
      updateData.status = status;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No fields provided for update",
      });
    }

    updateData.updated_at = new Date();

    const result = await db
      .collection("students")
      .findOneAndUpdate(
        {
          student_id: student_id,
          school_id: req.auth.school_id,
          status: "active",
        },
        {
          $set: updateData,
        },
        {
          returnDocument: "after",
        }
      );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Student updated successfully",
      data: result,
    });

  } catch (error) {
    console.error("Update student error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update student",
    });
  }
};

export const deleteStudent = async (req, res) => {
  try {
    const db = getDb();

    const { student_id } = req.params;

    if (!student_id) {
      return res.status(400).json({
        success: false,
        message: "Student ID is required",
      });
    }

    const result = await db
      .collection("students")
      .findOneAndUpdate(
        {
          student_id: student_id,
          school_id: req.auth.school_id,
          status: "active",
        },
        {
          $set: {
            status: "inactive",
            updated_at: new Date(),
          },
        },
        {
          returnDocument: "after",
        }
      );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Student deleted successfully",
      data: {
        student_id: result.student_id,
        status: result.status,
      },
    });

  } catch (error) {
    console.error("Delete student error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete student",
    });
  }
};