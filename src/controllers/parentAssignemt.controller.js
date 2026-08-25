import { getDb } from "../database/mongodb.js";

import {
  getAuthorizedParentChild
} from "../utils/parentAccess.js";


export const getMyChildAssignments = async (
  req,
  res
) => {
  try {
    const { student_id } = req.params;

    const db = getDb();

    const {
      parent,
      student
    } = await getAuthorizedParentChild(
      req,
      student_id
    );

    if (!parent) {
      return res.status(404).json({
        success: false,
        message: "Parent profile not found"
      });
    }

    if (!student) {
      return res.status(403).json({
        success: false,
        message:
          "You are not authorized to access this student"
      });
    }

    /*
     * Get assignments belonging to
     * the student's class.
     */
    const assignments = await db
      .collection("assignments")
      .find({
        school_id: req.auth.school_id,
        class_id: student.class_id
      })
      .sort({
        due_date: 1
      })
      .toArray();

    /*
     * Get this student's submissions.
     */
    const assignmentIds =
      assignments.map(
        (assignment) =>
          assignment.assignment_id
      );

    const submissions =
      assignmentIds.length > 0
        ? await db
            .collection(
              "assignment_submissions"
            )
            .find({
              school_id: req.auth.school_id,
              student_id: student_id,
              assignment_id: {
                $in: assignmentIds
              }
            })
            .toArray()
        : [];

    /*
     * Create quick lookup.
     */
    const submissionMap = new Map();

    submissions.forEach((submission) => {
      submissionMap.set(
        submission.assignment_id,
        submission
      );
    });

    /*
     * Merge assignment + submission.
     */
    const result = assignments.map(
      (assignment) => {

        const submission =
          submissionMap.get(
            assignment.assignment_id
          );

        let status = "pending";

        if (submission) {
          status =
            submission.status ||
            "submitted";
        } else if (
          assignment.due_date &&
          new Date(
            assignment.due_date
          ) < new Date()
        ) {
          status = "overdue";
        }

        return {
          assignment_id:
            assignment.assignment_id,

          title:
            assignment.title,

          description:
            assignment.description,

          subject_id:
            assignment.subject_id,

          class_id:
            assignment.class_id,

          teacher_id:
            assignment.teacher_id,

          due_date:
            assignment.due_date,

          status,

          submission: submission
            ? {
                submitted_at:
                  submission.submitted_at,

                marks:
                  submission.marks,

                feedback:
                  submission.feedback
              }
            : null
        };
      }
    );

    return res.status(200).json({
      success: true,

      data: {
        student_id: student_id,
        assignments: result
      }
    });

  } catch (error) {

    console.error(
      "Get child assignments error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to get child assignments"
    });
  }
};

export const getMyChildAssignmentDetails = async (
  req,
  res
) => {
  try {
    const {
      student_id,
      assignment_id
    } = req.params;

    const db = getDb();

    const {
      parent,
      student
    } = await getAuthorizedParentChild(
      req,
      student_id
    );

    if (!parent) {
      return res.status(404).json({
        success: false,
        message: "Parent profile not found"
      });
    }

    if (!student) {
      return res.status(403).json({
        success: false,
        message:
          "You are not authorized to access this student"
      });
    }

    const assignment =
      await db.collection(
        "assignments"
      ).findOne({
        school_id: req.auth.school_id,
        assignment_id: assignment_id,
        class_id: student.class_id
      });

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found"
      });
    }

    const submission =
      await db.collection(
        "assignment_submissions"
      ).findOne({
        school_id: req.auth.school_id,
        assignment_id: assignment_id,
        student_id: student_id
      });

    let status = "pending";

    if (submission) {
      status =
        submission.status ||
        "submitted";
    } else if (
      assignment.due_date &&
      new Date(
        assignment.due_date
      ) < new Date()
    ) {
      status = "overdue";
    }

    return res.status(200).json({
      success: true,

      data: {
        assignment,
        status,
        submission
      }
    });

  } catch (error) {

    console.error(
      "Get assignment details error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to get assignment details"
    });
  }
};
