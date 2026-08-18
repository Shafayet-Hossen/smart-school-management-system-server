import { getDb } from "../database/mongodb";

export const createAssignment = async (req, res) => {
  try {
    const db = getDb();

    const {
      assignment_title,
      description,
      class_id,
      subject_id,
      class_subject_id,
      assignment_type,
      total_marks,
      due_date,
      status
    } = req.body;

    if (
      !assignment_title ||
      !class_id ||
      !subject_id ||
      !class_subject_id ||
      total_marks === undefined ||
      !due_date
    ) {
      return res.status(400).json({
        success: false,
        message:
          "title, class_id, subject_id, class_subject_id, total_marks and due_date are required"
      });
    }

    const school_id = req.auth.school_id;

    // -----------------------------------------
    // 1. Verify class-subject-teacher assignment
    // -----------------------------------------

    const classSubject =
      await db.collection("class_subjects").findOne({
        class_subject_id,
        school_id,
        class_id,
        subject_id,
        teacher_id: req.auth.teacher_id,
        status: "active"
      });

    if (!classSubject) {
      return res.status(403).json({
        success: false,
        message:
          "You are not assigned to this class and subject"
      });
    }

    // -----------------------------------------
    // 2. Verify class
    // -----------------------------------------

    const classData =
      await db.collection("classes").findOne({
        class_id,
        school_id,
        status: "active"
      });

    if (!classData) {
      return res.status(404).json({
        success: false,
        message: "Class not found"
      });
    }

    // -----------------------------------------
    // 3. Verify subject
    // -----------------------------------------

    const subject =
      await db.collection("subjects").findOne({
        subject_id,
        school_id,
        status: "active"
      });

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found"
      });
    }

    // -----------------------------------------
    // 4. Validate marks
    // -----------------------------------------

    const marks = Number(total_marks);

    if (
      Number.isNaN(marks) ||
      marks <= 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "total_marks must be greater than zero"
      });
    }

    // -----------------------------------------
    // 5. Validate due date
    // -----------------------------------------

    const dueDate = new Date(due_date);

    if (Number.isNaN(dueDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid due_date"
      });
    }

    // -----------------------------------------
    // 6. Generate assignment ID
    // -----------------------------------------

    const count =
      await db.collection("assignments")
        .countDocuments({
          school_id
        });

    const assignment_id =
      `ASM-${String(count + 1).padStart(4, "0")}`;

    const now = new Date();

    // -----------------------------------------
    // 7. Create assignment
    // -----------------------------------------

    const assignment = {
      assignment_id,

      school_id,

      assignment_title: assignment_title.trim(),

      description:
        description?.trim() || "",

      class_id,
      subject_id,
      class_subject_id,

      teacher_id:
        req.auth.teacher_id,

      assignment_type:
        assignment_type || "homework",

      total_marks: marks,

      due_date: dueDate,

      status:
        status || "draft",

      created_at: now,
      updated_at: now
    };

    await db
      .collection("assignments")
      .insertOne(assignment);

    return res.status(201).json({
      success: true,
      message:
        "Assignment created successfully",
      data: assignment
    });

  } catch (error) {
    console.error(
      "Create assignment error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to create assignment"
    });
  }
};

export const getAssignments = async (req, res) => {
  try {
    const db = getDb();

    const {
      class_id,
      subject_id,
      status
    } = req.query;

    const filter = {
      school_id: req.auth.school_id
    };

    if (class_id) {
      filter.class_id = class_id;
    }

    if (subject_id) {
      filter.subject_id = subject_id;
    }

    if (status) {
      filter.status = status;
    }

    if (req.auth.role === "teacher") {
      filter.teacher_id =
        req.auth.teacher_id;
    }

    const assignments =
      await db.collection("assignments")
        .find(filter)
        .sort({
          due_date: -1
        })
        .toArray();

    return res.status(200).json({
      success: true,
      data: assignments
    });

  } catch (error) {
    console.error(
      "Get assignments error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to retrieve assignments"
    });
  }
};

export const getAssignmentById = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const { assignment_id } = req.params;

    const filter = {
      assignment_id: assignment_id,
      school_id: req.auth.school_id
    };

    if (req.auth.role === "teacher") {
      filter.teacher_id =
        req.auth.teacher_id;
    }

    const assignment =
      await db.collection("assignments")
        .findOne(filter);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: assignment
    });

  } catch (error) {
    console.error(
      "Get assignment error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to retrieve assignment"
    });
  }
};

export const getAssignmentById = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const { assignment_id } = req.params;

    const filter = {
      assignment_id: assignment_id,
      school_id: req.auth.school_id
    };

    if (req.auth.role === "teacher") {
      filter.teacher_id =
        req.auth.teacher_id;
    }

    const assignment =
      await db.collection("assignments")
        .findOne(filter);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: assignment
    });

  } catch (error) {
    console.error(
      "Get assignment error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to retrieve assignment"
    });
  }
};

export const updateAssignment = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const { assignment_id } = req.params;

    const existing =
      await db.collection("assignments")
        .findOne({
          assignment_id: assignment_id,
          school_id: req.auth.school_id,
          teacher_id: req.auth.teacher_id
        });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message:
          "Assignment not found"
      });
    }

    const {
      assignment_title,
      description,
      total_marks,
      due_date,
      status
    } = req.body;

    const updateData = {
      updated_at: new Date()
    };

    if (assignment_title !== undefined) {
      updateData.assignment_title =
        assignment_title.trim();
    }

    if (description !== undefined) {
      updateData.description =
        description.trim();
    }

    if (total_marks !== undefined) {
      const marks =
        Number(total_marks);

      if (
        Number.isNaN(marks) ||
        marks <= 0
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid total_marks"
        });
      }

      updateData.total_marks = marks;
    }

    if (due_date !== undefined) {
      const dueDate =
        new Date(due_date);

      if (Number.isNaN(
        dueDate.getTime()
      )) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid due_date"
        });
      }

      updateData.due_date =
        dueDate;
    }

    if (status !== undefined) {
      const allowedStatuses = [
        "draft",
        "published",
        "closed"
      ];

      if (
        !allowedStatuses.includes(status)
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid assignment status"
        });
      }

      updateData.status = status;
    }

    const result =
      await db.collection("assignments")
        .findOneAndUpdate(
          {
            assignment_id: assignmentId,
            school_id: req.auth.school_id,
            teacher_id: req.auth.teacher_id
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
      "Update assignment error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to update assignment"
    });
  }
};



