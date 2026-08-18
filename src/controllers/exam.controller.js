import { getDb } from "../database/mongodb.js";


export const createExam = async (req, res) => {
  try {
    const db = getDb();

    const {
      exam_title,
      exam_type,
      class_subject_id,
      exam_date,
      total_marks
    } = req.body;

    const school_id = req.auth.school_id;

    if (
      !exam_title ||
      !exam_type ||
      !class_subject_id ||
      !exam_date ||
      total_marks === undefined
    ) {
      return res.status(400).json({
        success: false,
        message:
          "title, exam_type, class_subject_id, exam_date and total_marks are required"
      });
    }

    if (Number(total_marks) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Total marks must be greater than 0"
      });
    }

    const allowedExamTypes = [
      "class_test",
      "quiz",
      "midterm",
      "term",
      "final",
      "assignment"
    ];

    if (!allowedExamTypes.includes(exam_type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid exam type"
      });
    }

    /*
     * IMPORTANT:
     * Find the class-subject assignment using
     * the current tenant.
     */
    const assignment = await db
      .collection("class_subjects")
      .findOne({
        class_subject_id,
        school_id,
        status: "active"
      });

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message:
          "Class-subject assignment not found"
      });
    }

    /*
     * Teacher authorization.
     *
     * A teacher can only create an exam for
     * an assignment assigned to that teacher.
     */
    if (
      req.auth.role === "teacher" &&
      assignment.teacher_id !== req.auth.teacher_id
    ) {
      return res.status(403).json({
        success: false,
        message:
          "You are not assigned to this class and subject"
      });
    }

    const examCount = await db
      .collection("exams")
      .countDocuments({
        school_id
      });

    const exam_id =
      `EXM-${String(examCount + 1).padStart(4, "0")}`;

    const now = new Date();

    const exam = {
      exam_id,
      school_id,

      exam_title: exam_title.trim(),
      exam_type,

      class_subject_id,

      class_id: assignment.class_id,
      subject_id: assignment.subject_id,
      teacher_id: assignment.teacher_id,

      exam_date,
      total_marks: Number(total_marks),

      status: "scheduled",

      created_by: req.auth.user_id,

      created_at: now,
      updated_at: now
    };

    await db
      .collection("exams")
      .insertOne(exam);

    return res.status(201).json({
      success: true,
      message: "Exam created successfully",
      data: exam
    });

  } catch (error) {
    console.error(
      "Create exam error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to create exam"
    });
  }
};

export const getExams = async (req, res) => {
  try {
    const db = getDb();

    const filter = {
      school_id: req.auth.school_id,
      status: {
        $ne: "cancelled"
      }
    };

    /*
     * Teachers should only see exams
     * belonging to their assignments.
     */
    if (req.auth.role === "teacher") {
      filter.teacher_id = req.auth.teacher_id;
    }

    const exams = await db
      .collection("exams")
      .find(filter)
      .sort({
        exam_date: 1
      })
      .toArray();

    return res.status(200).json({
      success: true,
      data: exams
    });

  } catch (error) {
    console.error(
      "Get exams error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve exams"
    });
  }
};

export const getExamById = async (req, res) => {
  try {
    const db = getDb();

    const { exam_id } = req.params;

    const filter = {
      exam_id: exam_id,
      school_id: req.auth.school_id
    };

    if (req.auth.role === "teacher") {
      filter.teacher_id = req.auth.teacher_id;
    }

    const exam = await db
      .collection("exams")
      .findOne(filter);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: "Exam not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: exam
    });

  } catch (error) {
    console.error(
      "Get exam error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve exam"
    });
  }
};

export const updateExam = async (req, res) => {
  try {
    const db = getDb();

    const { exam_id } = req.params;

    const {
      exam_title,
      exam_type,
      exam_date,
      total_marks,
      status
    } = req.body;

    const filter = {
      exam_id: exam_id,
      school_id: req.auth.school_id
    };

    if (req.auth.role === "teacher") {
      filter.teacher_id = req.auth.teacher_id;
    }

    const updateData = {};

    if (exam_title !== undefined) {
      updateData.exam_title = exam_title.trim();
    }

    if (exam_type !== undefined) {
      const allowedExamTypes = [
        "class_test",
        "quiz",
        "midterm",
        "term",
        "final",
        "assignment"
      ];

      if (!allowedExamTypes.includes(exam_type)) {
        return res.status(400).json({
          success: false,
          message: "Invalid exam type"
        });
      }

      updateData.exam_type = exam_type;
    }

    if (exam_date !== undefined) {
      updateData.exam_date = exam_date;
    }

    if (total_marks !== undefined) {
      if (Number(total_marks) <= 0) {
        return res.status(400).json({
          success: false,
          message:
            "Total marks must be greater than 0"
        });
      }

      updateData.total_marks =
        Number(total_marks);
    }

    if (status !== undefined) {
      const allowedStatuses = [
        "draft",
        "scheduled",
        "completed",
        "cancelled"
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid exam status"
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
      .collection("exams")
      .findOneAndUpdate(
        filter,
        {
          $set: updateData
        },
        {
          returnDocument: "after"
        }
      );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Exam not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Exam updated successfully",
      data: result
    });

  } catch (error) {
    console.error(
      "Update exam error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to update exam"
    });
  }
};

export const deleteExam = async (req, res) => {
  try {
    const db = getDb();

    const { exam_id } = req.params;

    const filter = {
      exam_id: exam_id,
      school_id: req.auth.school_id,
      status: {
        $ne: "cancelled"
      }
    };

    if (req.auth.role === "teacher") {
      filter.teacher_id = req.auth.teacher_id;
    }

    const result = await db
      .collection("exams")
      .findOneAndUpdate(
        filter,
        {
          $set: {
            status: "cancelled",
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
        message: "Exam not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Exam cancelled successfully",
      data: {
        exam_id: result.exam_id,
        status: result.status
      }
    });

  } catch (error) {
    console.error(
      "Delete exam error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to cancel exam"
    });
  }
};