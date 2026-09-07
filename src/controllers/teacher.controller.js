import { ObjectId } from "mongodb";
import { getDb } from "../database/mongodb.js";
import { getTeacherClasses } from "../services/teacherClassService.js";
import { getTeacherStudents } from "../services/teacherStudentService.js";
import { createTeacherAssignment, getTeacherAssignments } from "../services/teacherAssignmentService.js";


export const createTeacher = async (req, res) => {
  try {
    const db = getDb();

    const {
      first_name,
      last_name,
      email,
      phone,
      employee_id,
      gender,
      date_of_birth,
      designation,
      department,
      qualification,
      joining_date,
      subject,
    } = req.body;

    if (
      !first_name ||
      !last_name ||
      !email 
      // ||
      // !employee_id
    ) {
      return res.status(400).json({
        success: false,
        message:
          "first_name, last_name, email and employee_id are required",
      });
    }

    const normalizedEmail =
      email.trim().toLowerCase();

    const teacherExists = await db
      .collection("teachers")
      .findOne({
        school_id: req.auth.school_id,
        email: normalizedEmail,
      });

    if (teacherExists) {
      return res.status(409).json({
        success: false,
        message:
          "A teacher with this email already exists",
      });
    }

    const teacherCount = await db
      .collection("teachers")
      .countDocuments();

    const teacher_id =
      `TCH-${String(teacherCount + 1).padStart(4, "0")}`;

    const now = new Date();

    const teacher = {
      teacher_id: teacher_id,
      school_id: req.auth.school_id,
      first_name: first_name.trim(),
      last_name: last_name.trim(),

      email: normalizedEmail,
      phone: phone?.trim() || null,

      // employee_id: employee_id.trim(),

      designation:
        designation?.trim() || null,

      department:
        department?.trim() || null,

      subject: subject?.trim() || null,

      gender: gender?.trim() || null,

      date_of_birth:
        date_of_birth?.trim() || null,

      qualification:
        qualification?.trim() || null,

      joining_date:
        joining_date?.trim() || null,

      status: "invited",

      created_at: now,
      updated_at: now,
    };

    await db.collection("teachers").insertOne(
      teacher
    );

    return res.status(201).json({
      success: true,
      message: "Teacher created successfully",
      data: teacher,
    });

  } catch (error) {
    console.error(
      "Create teacher error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to create teacher",
    });
  }
};

export const getTeachers = async (req, res) => {
  try {
    const db = getDb();

    const page = Math.max(
      parseInt(req.query.page, 10) || 1,
      1
    );

    const limit = Math.min(
      Math.max(
        parseInt(req.query.limit, 10) || 10,
        1
      ),
      100
    );

    const skip = (page - 1) * limit;

    const filter = {
      school_id: req.auth.school_id,
      // status: "active",
    };

    const [teachers, total] =
      await Promise.all([
        db
          .collection("teachers")
          .find(filter)
          .sort({
            created_at: -1,
          })
          .skip(skip)
          .limit(limit)
          .toArray(),

        db
          .collection("teachers")
          .countDocuments(filter),
      ]);

    return res.status(200).json({
      success: true,

      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(
          total / limit
        ),
      },

      data: teachers,
    });

  } catch (error) {
    console.error(
      "Get teachers error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve teachers",
    });
  }
};

export const getTeacherById = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const { teacherId } = req.params;
    console.log("Teacher_ID:", teacherId);

    if (!teacherId) {
      return res.status(400).json({
        success: false,
        message: "Teacher ID is required",
      });
    }

    const teacher = await db
      .collection("teachers")
      .findOne({
        _id: new ObjectId(teacherId),
        school_id: req.auth.school_id,
      });

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Teacher not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: teacher,
    });

  } catch (error) {
    console.error(
      "Get teacher error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve teacher",
    });
  }
};

export const updateTeacher = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const { teacherId } = req.params;

    if (!teacherId) {
      return res.status(400).json({
        success: false,
        message: "Teacher ID is required",
      });
    }

    const {
      first_name,
      last_name,
      email,
      phone,
      employee_id,
      designation,
      department,
      subject,
      status,
      nid,
      gender,
      date_of_birth,
      qualification,
      joining_date,
      employment_type,
      address,

    } = req.body;

    const updateData = {};

    if (first_name !== undefined) {
      updateData.first_name =
        first_name.trim();
    }

    if (last_name !== undefined) {
      updateData.last_name =
        last_name.trim();
    }

    if (email !== undefined) {
      updateData.email =
        email.trim().toLowerCase();
    }

    if (phone !== undefined) {
      updateData.phone =
        phone.trim();
    }

    if (employee_id !== undefined) {
      updateData.employee_id =
        employee_id.trim();
    }

    if (designation !== undefined) {
      updateData.designation =
        designation.trim();
    }

    if (department !== undefined) {
      updateData.department =
        department.trim();
    }

    if (subject !== undefined) {
      updateData.subjects = subject.trim();
    }

    if (nid !== undefined) {
      updateData.nid = nid.trim();
    }

    if (gender !== undefined) {
      updateData.gender = gender.trim();
    }

    if (date_of_birth !== undefined) {
      updateData.date_of_birth = date_of_birth.trim();
    }

    if (qualification !== undefined) {
      updateData.qualification = qualification.trim();
    }

    if (joining_date !== undefined) {
      updateData.joining_date = joining_date.trim();
    }

    if (employment_type !== undefined) {
      updateData.employment_type = employment_type.trim();
    }

    if (address !== undefined) {
      updateData.address = address.trim();
    }


    if (status !== undefined) {
      const allowedStatuses = [
        "active",
        "inactive",
        "resigned",
        "invited",
      ];

      if (
        !allowedStatuses.includes(status)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid teacher status",
        });
      }

      updateData.status = status;
    }

    if (
      Object.keys(updateData).length === 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "No fields provided for update",
      });
    }

    updateData.updated_at = new Date();

    const result = await db
      .collection("teachers")
      .findOneAndUpdate(
        {
          _id: new ObjectId(teacherId),
          school_id: req.auth.school_id,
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
        message: "Teacher not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Teacher updated successfully",
      data: result,
    });

  } catch (error) {
    console.error(
      "Update teacher error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to update teacher",
    });
  }
};

export const deleteTeacher = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const { teacherId } = req.params;

    if (!teacher_id) {
      return res.status(400).json({
        success: false,
        message: "Teacher ID is required",
      });
    }

    const result = await db
      .collection("teachers")
      .findOneAndUpdate(
        {
          teacher_id: teacher_id,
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
        message: "Teacher not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Teacher deleted successfully",
      data: {
        teacher_id: result.teacher_id,
        status: result.status,
      },
    });

  } catch (error) {
    console.error(
      "Delete teacher error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to delete teacher",
    });
  }
};

export const getTeacherClassesController = async (req, res) => {
  try {
    const classes = await getTeacherClasses(req.auth);

    res.status(200).json({
      success: true,
      message: "Teacher classes retrieved successfully",
      data: classes,
    });
  } catch (error) {
    console.error("Get teacher classes error:", error);

    res.status(500).json({
      success: false,
      message: error.message || "Failed to retrieve teacher classes",
    });
  }
};

export const getTeacherStudentsController = async (req, res) => {
  try {
    const {
      search = "",
      class_id,
      section_id,
    } = req.query;

    const result = await getTeacherStudents(req.auth, {
      search,
      class_id,
      section_id,
    });

    res.status(200).json({
      success: true,
      message: "Teacher students retrieved successfully",
      data: result.students,
      total: result.total,
    });
  } catch (error) {
    console.error("Get teacher students error:", error);

    res.status(500).json({
      success: false,
      message:
        error.message || "Failed to retrieve teacher students",
    });
  }
};

export const getTeacherAssignmentsController =
  async (req, res) => {
    try {
      const {
        search = "",
        class_id,
        section_id,
        status,
      } = req.query;

      const assignments =
        await getTeacherAssignments(
          req.auth,
          {
            search,
            class_id,
            section_id,
            status,
          }
        );

      res.status(200).json({
        success: true,
        message:
          "Assignments retrieved successfully",
        data: assignments,
      });
    } catch (error) {
      console.error(
        "Get teacher assignments error:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          error.message ||
          "Failed to retrieve assignments",
      });
    }
  };

export const createTeacherAssignmentController = async (req, res) => {
  try {
    const assignment = await createTeacherAssignment(
      req.auth,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: "Assignment created successfully",
      data: assignment,
    });
  } catch (error) {
    console.error("Create teacher assignment error:", error);

    return res.status(400).json({
      success: false,
      message:
        error.message || "Failed to create assignment",
    });
  }
};