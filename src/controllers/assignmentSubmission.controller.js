import { getDb } from "../database/mongodb.js";


export const submitAssignment = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const { assignment_id } = req.params;

    const {
      answer_text,
      attachment_url
    } = req.body;

    const school_id =
      req.auth.school_id;

    // -----------------------------------------
    // 1. Find published assignment
    // -----------------------------------------

    const assignment =
      await db.collection("assignments")
        .findOne({
          assignment_id: assignment_id,
          school_id,
          status: "published"
        });

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message:
          "Assignment not found or not published"
      });
    }

    // -----------------------------------------
    // 2. Get student
    // -----------------------------------------

    const student =
      await db.collection("students")
        .findOne({
          student_id: req.auth.student_id,
          school_id,
          status: "active"
        });

    if (!student) {
      return res.status(404).json({
        success: false,
        message:
          "Student profile not found"
      });
    }

    // -----------------------------------------
    // 3. Verify student class
    // -----------------------------------------

    if (
      student.class_id !==
      assignment.class_id
    ) {
      return res.status(403).json({
        success: false,
        message:
          "You are not enrolled in this class"
      });
    }

    // -----------------------------------------
    // 4. Check existing submission
    // -----------------------------------------

    const existing =
      await db.collection(
        "assignment_submissions"
      ).findOne({
        school_id,
        assignment_id:
          assignment.assignment_id,
        student_id:
          student.student_id
      });

    if (existing) {
      return res.status(409).json({
        success: false,
        message:
          "You have already submitted this assignment"
      });
    }

    // -----------------------------------------
    // 5. Determine status
    // -----------------------------------------

    const now = new Date();

    const status =
      now > new Date(assignment.due_date)
        ? "late"
        : "submitted";

    // -----------------------------------------
    // 6. Generate submission ID
    // -----------------------------------------

    const count =
      await db.collection(
        "assignment_submissions"
      ).countDocuments({
        school_id
      });

    const submission_id =
      `SUBM-${String(count + 1).padStart(4, "0")}`;

    // -----------------------------------------
    // 7. Create submission
    // -----------------------------------------

    const submission = {
      submission_id,

      school_id,

      assignment_id:
        assignment.assignment_id,

      student_id:
        student.student_id,

      answer_text:
        answer_text?.trim() || "",

      attachment_url:
        attachment_url || null,

      submitted_at: now,

      status,

      marks_obtained: null,

      feedback: null,

      graded_by: null,

      graded_at: null,

      created_at: now,
      updated_at: now
    };

    await db
      .collection("assignment_submissions")
      .insertOne(submission);

    return res.status(201).json({
      success: true,
      message:
        "Assignment submitted successfully",
      data: submission
    });

  } catch (error) {
    console.error(
      "Submit assignment error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to submit assignment"
    });
  }
};

export const getAssignmentSubmissions = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const { assignment_id } = req.params;

    const assignment =
      await db.collection("assignments")
        .findOne({
          assignment_id: assignment_id,
          school_id: req.auth.school_id,
          teacher_id: req.auth.teacher_id
        });

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message:
          "Assignment not found"
      });
    }

    const submissions =
      await db.collection(
        "assignment_submissions"
      )
        .aggregate([
          {
            $match: {
              school_id:
                req.auth.school_id,

              assignment_id:
                assignment_id
            }
          },

          {
            $lookup: {
              from: "students",

              localField:
                "student_id",

              foreignField:
                "student_id",

              as: "student"
            }
          },

          {
            $unwind: {
              path: "$student",
              preserveNullAndEmptyArrays: true
            }
          },

          {
            $project: {
              _id: 0,

              submission_id: 1,

              student_id: 1,

              student_name:
                "$student.name",

              answer_text: 1,

              attachment_url: 1,

              submitted_at: 1,

              status: 1,

              marks_obtained: 1,

              feedback: 1,

              graded_at: 1
            }
          },

          {
            $sort: {
              submitted_at: -1
            }
          }
        ])
        .toArray();

    return res.status(200).json({
      success: true,
      data: submissions
    });

  } catch (error) {
    console.error(
      "Get assignment submissions error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to retrieve submissions"
    });
  }
};

export const gradeSubmission = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const { submission_id } =
      req.params;

    const {
      marks_obtained,
      feedback
    } = req.body;

    const submission =
      await db.collection(
        "assignment_submissions"
      ).findOne({
        submission_id: submission_id,
        school_id: req.auth.school_id
      });

    if (!submission) {
      return res.status(404).json({
        success: false,
        message:
          "Submission not found"
      });
    }

    // -----------------------------------------
    // Verify teacher owns assignment
    // -----------------------------------------

    const assignment =
      await db.collection("assignments")
        .findOne({
          assignment_id:
            submission.assignment_id,

          school_id:
            req.auth.school_id,

          teacher_id:
            req.auth.teacher_id
        });

    if (!assignment) {
      return res.status(403).json({
        success: false,
        message:
          "You are not authorized to grade this submission"
      });
    }

    const marks =
      Number(marks_obtained);

    if (
      Number.isNaN(marks) ||
      marks < 0 ||
      marks > assignment.total_marks
    ) {
      return res.status(400).json({
        success: false,
        message:
          `Marks must be between 0 and ${assignment.total_marks}`
      });
    }

    const result =
      await db.collection(
        "assignment_submissions"
      ).findOneAndUpdate(
        {
          submission_id:
            submission_id,

          school_id:
            req.auth.school_id
        },
        {
          $set: {
            marks_obtained: marks,

            feedback:
              feedback?.trim() || "",

            status: "graded",

            graded_by:
              req.auth.teacher_id,

            graded_at:
              new Date(),

            updated_at:
              new Date()
          }
        },
        {
          returnDocument: "after"
        }
      );

    return res.status(200).json({
      success: true,
      message:
        "Assignment submission graded successfully",
      data: result
    });

  } catch (error) {
    console.error(
      "Grade submission error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to grade submission"
    });
  }
};

