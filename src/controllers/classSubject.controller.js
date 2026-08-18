import { getDb } from "../database/mongodb.js";

export const createClassSubject = async (req, res) => {
  try {
    const db = getDb();

    const {
      class_id,
      subject_id,
      teacher_id
    } = req.body;

    if (!class_id || !subject_id || !teacher_id) {
      return res.status(400).json({
        success: false,
        message:
          "class_id, subject_id and teacher_id are required"
      });
    }

    const school_id = req.auth.school_id;
    console.log("class_id:",class_id);
    console.log("school_id",school_id);
    // Verify class belongs to this tenant
    const classDocument = await db
      .collection("academic_classes")
      .findOne({
        class_id,
        school_id,
        status: "active"
      });
    console.log("classDocument",classDocument);
    
    if (!classDocument) {
      return res.status(404).json({
        success: false,
        message: "Class not found"
      });
    }

    // Verify subject belongs to this tenant
    const subjectDocument = await db
      .collection("subjects")
      .findOne({
        subject_id,
        school_id,
        status: "active"
      });
    console.log("Subjects:",subjectDocument);
    if (!subjectDocument) {
      return res.status(404).json({
        success: false,
        message: "Subject not found"
      });
    }

    // Verify teacher belongs to this tenant
    const teacherDocument = await db
      .collection("teachers")
      .findOne({
        teacher_id,
        school_id,
        status: "active"
      });
    console.log("teachers:",teacherDocument);

    if (!teacherDocument) {
      return res.status(404).json({
        success: false,
        message: "Teacher not found"
      });
    }

    // Check duplicate assignment
    const existingAssignment = await db
      .collection("class_subjects")
      .findOne({
        school_id,
        class_id,
        subject_id,
        status: "active"
      });

    if (existingAssignment) {
      return res.status(409).json({
        success: false,
        message:
          "This subject is already assigned to this class"
      });
    }

    const assignmentCount = await db
      .collection("class_subjects")
      .countDocuments({
        school_id
      });

    const class_subject_id =
      `CS-${String(assignmentCount + 1).padStart(4, "0")}`;

    const now = new Date();

    const assignment = {
      class_subject_id,
      school_id,
      class_id,
      subject_id,
      teacher_id,
      status: "active",
      created_at: now,
      updated_at: now
    };

    await db
      .collection("class_subjects")
      .insertOne(assignment);

    return res.status(201).json({
      success: true,
      message:
        "Class-subject-teacher assignment created successfully",
      data: assignment
    });

  } catch (error) {
    console.error(
      "Create class subject assignment error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to create class subject assignment"
    });
  }
};

export const getClassSubjects = async (req, res) => {
  try {
    const db = getDb();

    const assignments = await db
      .collection("class_subjects")
      .aggregate([
        {
          $match: {
            school_id: req.auth.school_id,
            status: "active"
          }
        },

        {
          $lookup: {
            from: "classes",
            localField: "class_id",
            foreignField: "class_id",
            as: "class"
          }
        },

        {
          $lookup: {
            from: "subjects",
            localField: "subject_id",
            foreignField: "subject_id",
            as: "subject"
          }
        },

        {
          $lookup: {
            from: "teachers",
            localField: "teacher_id",
            foreignField: "teacher_id",
            as: "teacher"
          }
        },

        {
          $unwind: {
            path: "$class",
            preserveNullAndEmptyArrays: true
          }
        },

        {
          $unwind: {
            path: "$subject",
            preserveNullAndEmptyArrays: true
          }
        },

        {
          $unwind: {
            path: "$teacher",
            preserveNullAndEmptyArrays: true
          }
        },

        {
          $project: {
            _id: 0,

            class_subject_id: 1,
            school_id: 1,

            class_id: 1,
            subject_id: 1,
            teacher_id: 1,

            status: 1,

            class_name: "$class.class_name",
            class_code: "$class.class_code",

            subject_name: "$subject.subject_name",
            subject_code: "$subject.subject_code",

            teacher_name: "$teacher.teacher_name",

            created_at: 1,
            updated_at: 1
          }
        },

        {
          $sort: {
            class_name: 1,
            subject_name: 1
          }
        }
      ])
      .toArray();

    return res.status(200).json({
      success: true,
      data: assignments
    });

  } catch (error) {
    console.error(
      "Get class subjects error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to retrieve class subject assignments"
    });
  }
};

export const getClassSubjectById = async (req, res) => {
  try {
    const db = getDb();

    const { class_subject_id } = req.params;

    const assignment = await db
      .collection("class_subjects")
      .aggregate([
        {
          $match: {
            class_subject_id: class_subject_id,
            school_id: req.auth.school_id
          }
        },

        {
          $lookup: {
            from: "classes",
            localField: "class_id",
            foreignField: "class_id",
            as: "class"
          }
        },

        {
          $lookup: {
            from: "subjects",
            localField: "subject_id",
            foreignField: "subject_id",
            as: "subject"
          }
        },

        {
          $lookup: {
            from: "teachers",
            localField: "teacher_id",
            foreignField: "teacher_id",
            as: "teacher"
          }
        },

        {
          $unwind: {
            path: "$class",
            preserveNullAndEmptyArrays: true
          }
        },

        {
          $unwind: {
            path: "$subject",
            preserveNullAndEmptyArrays: true
          }
        },

        {
          $unwind: {
            path: "$teacher",
            preserveNullAndEmptyArrays: true
          }
        },

        {
          $project: {
            _id: 0,
            class_subject_id: 1,
            school_id: 1,

            class_id: 1,
            subject_id: 1,
            teacher_id: 1,

            class_name: "$class.class_name",
            subject_name: "$subject.subject_name",
            teacher_name: "$teacher.teacher_name",

            status: 1,
            created_at: 1,
            updated_at: 1
          }
        }
      ])
      .toArray();

    if (assignment.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: assignment[0]
    });

  } catch (error) {
    console.error(
      "Get class subject error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to retrieve assignment"
    });
  }
};

export const updateClassSubject = async (req, res) => {
  try {
    const db = getDb();

    const { class_subject_id } = req.params;

    const {
      teacher_id,
      status
    } = req.body;

    const school_id = req.auth.school_id;

    const assignment = await db
      .collection("class_subjects")
      .findOne({
        class_subject_id: class_subject_id,
        school_id
      });

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found"
      });
    }

    const updateData = {};

    if (teacher_id !== undefined) {

      const teacher = await db
        .collection("teachers")
        .findOne({
          teacher_id,
          school_id,
          status: "active"
        });

      if (!teacher) {
        return res.status(404).json({
          success: false,
          message: "Teacher not found"
        });
      }

      updateData.teacher_id = teacher_id;
    }

    if (status !== undefined) {

      if (!["active", "inactive"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status"
        });
      }

      updateData.status = status;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message:
          "No fields provided for update"
      });
    }

    updateData.updated_at = new Date();

    const result = await db
      .collection("class_subjects")
      .findOneAndUpdate(
        {
          class_subject_id: class_subject_id,
          school_id
        },
        {
          $set: updateData
        },
        {
          returnDocument: "after"
        }
      );

    return res.status(200).json({
      success: true,
      message:
        "Assignment updated successfully",
      data: result
    });

  } catch (error) {
    console.error(
      "Update class subject error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to update assignment"
    });
  }
};

export const deleteClassSubject = async (req, res) => {
  try {
    const db = getDb();

    const { class_subject_id } = req.params;

    const result = await db
      .collection("class_subjects")
      .findOneAndUpdate(
        {
          class_subject_id: class_subject_id,
          school_id: req.auth.school_id,
          status: "active"
        },
        {
          $set: {
            status: "inactive",
            updated_at: new Date()
          }
        },
        {
          returnDocument: "after"
        }
      );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found"
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Assignment deleted successfully"
    });

  } catch (error) {
    console.error(
      "Delete class subject error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to delete assignment"
    });
  }
};
