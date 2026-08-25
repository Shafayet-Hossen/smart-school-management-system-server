import { getDb } from "../database/mongodb.js";

import {
  getAuthorizedParentChild
} from "../utils/parentAccess.js";


export const getMyChildAcademicOverview = async (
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

    console.log("parent:",parent);
    console.log("Student:",student);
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

    const results = await db
      .collection("results")
      .find({
        school_id: req.auth.school_id,
        student_id: student_id
      })
      .sort({
        created_at: -1
      })
      .toArray();

    let totalMarks = 0;
    let totalObtained = 0;

    let highest = null;
    let lowest = null;

    results.forEach((result) => {
      const obtained = Number(
        result.obtained_marks || 0
      );

      const total = Number(
        result.total_marks || 0
      );

      totalObtained += obtained;
      totalMarks += total;

      if (
        highest === null ||
        obtained > highest.obtained_marks
      ) {
        highest = {
          subject_id: result.subject_id,
          obtained_marks: obtained,
          total_marks: total
        };
      }

      if (
        lowest === null ||
        obtained < lowest.obtained_marks
      ) {
        lowest = {
          subject_id: result.subject_id,
          obtained_marks: obtained,
          total_marks: total
        };
      }
    });

    const averagePercentage =
      totalMarks > 0
        ? (totalObtained / totalMarks) * 100
        : 0;

    return res.status(200).json({
      success: true,

      data: {
        student_id: student_id,

        total_exams: results.length,

        total_marks: totalMarks,

        total_obtained: totalObtained,

        average_percentage:
          Number(
            averagePercentage.toFixed(2)
          ),

        highest,

        lowest,

        recent_results: results.slice(0, 10)
      }
    });

  } catch (error) {
    console.error(
      "Get child academic overview error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to get academic overview"
    });
  }
};

