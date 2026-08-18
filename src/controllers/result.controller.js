import { ObjectId } from "mongodb";
import { getDb } from "../database/mongodb.js";

const getAuthorizedExam = async (db, req, exam_id) => {
  const filter = {
    exam_id: exam_id,
    school_id: req.auth.school_id,
    status: {
      $ne: "cancelled"
    }
  };

  if (req.auth.role === "teacher") {
    filter.teacher_id = req.auth.user_id;
  }

  return await db
    .collection("exams")
    .findOne(filter);
};

export const createExamResult = async (req, res) => {
  try {
    const db = getDb();

    const { exam_id } = req.params;

    const {
      student_id,
      marks_obtained,
      remarks
    } = req.body;

    if (
      !student_id ||
      marks_obtained === undefined
    ) {
      return res.status(400).json({
        success: false,
        message:
          "student_id and marks_obtained are required"
      });
    }

    const school_id = req.auth.school_id;

    // -----------------------------------------
    // 1. Verify exam belongs to this tenant
    // -----------------------------------------

    const exam = await getAuthorizedExam(
      db,
      req,
      exam_id
    );

    if (!exam) {
      return res.status(404).json({
        success: false,
        message:
          "Exam not found or you are not authorized"
      });
    }

    // -----------------------------------------
    // 2. Validate marks
    // -----------------------------------------

    const marks = Number(marks_obtained);

    if (Number.isNaN(marks)) {
      return res.status(400).json({
        success: false,
        message:
          "marks_obtained must be a number"
      });
    }

    if (marks < 0) {
      return res.status(400).json({
        success: false,
        message:
          "Marks cannot be negative"
      });
    }

    if (marks > exam.total_marks) {
      return res.status(400).json({
        success: false,
        message:
          `Marks cannot exceed ${exam.total_marks}`
      });
    }

    // -----------------------------------------
    // 3. Find student within same tenant
    // -----------------------------------------

    const student = await db
      .collection("students")
      .findOne({
        student_id,
        school_id,
        status: "active"
      });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    // -----------------------------------------
    // 4. Verify student belongs to exam class
    // -----------------------------------------

    if (
      student.class_id !== exam.class_id
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Student does not belong to the exam class"
      });
    }

    // -----------------------------------------
    // 5. Check duplicate result
    // -----------------------------------------

    const existingResult = await db
      .collection("exam_results")
      .findOne({
        school_id,
        exam_id: exam.exam_id,
        student_id
      });

    if (existingResult) {
      return res.status(409).json({
        success: false,
        message:
          "Result already exists for this student"
      });
    }

    // -----------------------------------------
    // 6. Calculate percentage
    // -----------------------------------------

    const percentage =
      Number(
        ((marks / exam.total_marks) * 100)
          .toFixed(2)
      );

    // -----------------------------------------
    // 7. Calculate grade
    // -----------------------------------------

    const grade = calculateGrade(
      percentage
    );

    // -----------------------------------------
    // 8. Generate result ID
    // -----------------------------------------

    const resultCount = await db
      .collection("exam_results")
      .countDocuments({
        school_id
      });

    const result_id =
      `RES-${String(resultCount + 1).padStart(4, "0")}`;

    const now = new Date();

    // -----------------------------------------
    // 9. Create result
    // -----------------------------------------

    const result = {
      result_id,

      school_id,

      exam_id: exam.exam_id,
      student_id,

      marks_obtained: marks,
      total_marks: exam.total_marks,
      percentage,

      grade,

      remarks:
        remarks?.trim() || "",

      entered_by:
        req.auth.teacher_id ||
        req.auth.user_id,

      created_at: now,
      updated_at: now
    };

    await db
      .collection("results")
      .insertOne(result);

    return res.status(201).json({
      success: true,
      message:
        "Student result created successfully",
      data: result
    });

  } catch (error) {
    console.error(
      "Create exam result error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to create exam result"
    });
  }
};

export const calculateGrade = (percentage) => {
  if (percentage >= 80) {
    return "A+";
  }

  if (percentage >= 70) {
    return "A";
  }

  if (percentage >= 60) {
    return "A-";
  }

  if (percentage >= 50) {
    return "B";
  }

  if (percentage >= 40) {
    return "C";
  }

  if (percentage >= 33) {
    return "D";
  }

  return "F";
};

// const calculateGrade = (percentage) => {
//   if (percentage >= 80) {
//     return "A+";
//   }

//   if (percentage >= 70) {
//     return "A";
//   }

//   if (percentage >= 60) {
//     return "A-";
//   }

//   if (percentage >= 50) {
//     return "B";
//   }

//   if (percentage >= 40) {
//     return "C";
//   }

//   if (percentage >= 33) {
//     return "D";
//   }

//   return "F";
// };

export const getExamResults = async (req, res) => {
  try {
    const db = getDb();

    const { exam_id } = req.params;

    // Verify exam authorization
    const exam = await getAuthorizedExam(
      db,
      req,
      exam_id
    );

    if (!exam) {
      return res.status(404).json({
        success: false,
        message:
          "Exam not found or you are not authorized"
      });
    }

    const results = await db
      .collection("results")
      .aggregate([
        {
          $match: {
            school_id: req.auth.school_id,
            exam_id: exam.exam_id
          }
        },

        {
          $lookup: {
            from: "students",
            localField: "student_id",
            foreignField: "student_id",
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

            result_id: 1,
            exam_id: 1,
            student_id: 1,

            marks_obtained: 1,
            total_marks: 1,
            percentage: 1,

            grade: 1,
            remarks: 1,

            student_name: "$student.name",

            created_at: 1,
            updated_at: 1
          }
        },

        {
          $sort: {
            percentage: -1
          }
        }
      ])
      .toArray();

    return res.status(200).json({
      success: true,

      data: {
        exam: {
          exam_id: exam.exam_id,
          exam_title: exam.title,
          total_marks: exam.total_marks,
          class_id: exam.class_id,
          subject_id: exam.subject_id
        },

        results
      }
    });

  } catch (error) {
    console.error(
      "Get exam results error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to retrieve exam results"
    });
  }
};

export const getExamResultById = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const { result_id } = req.params;

    const result = await db
      .collection("results")
      .findOne({
        result_id: resultId,
        school_id: req.auth.school_id
      });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Result not found"
      });
    }

    // Teachers can only access results
    // belonging to their own exams.
    if (req.auth.role === "teacher") {

      const exam = await db
        .collection("exams")
        .findOne({
          exam_id: result.exam_id,
          school_id: req.auth.school_id,
          teacher_id: req.auth.teacher_id
        });

      if (!exam) {
        return res.status(403).json({
          success: false,
          message:
            "You are not authorized to view this result"
        });
      }
    }

    return res.status(200).json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error(
      "Get exam result error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to retrieve result"
    });
  }
};

export const updateExamResult = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const { result_id } = req.params;

    const {
      marks_obtained,
      remarks
    } = req.body;

    if (marks_obtained === undefined) {
      return res.status(400).json({
        success: false,
        message:
          "marks_obtained is required"
      });
    }

    const marks = Number(marks_obtained);

    if (Number.isNaN(marks)) {
      return res.status(400).json({
        success: false,
        message:
          "marks_obtained must be a number"
      });
    }

    // -----------------------------------------
    // Find result within tenant
    // -----------------------------------------

    const existingResult = await db
      .collection("results")
      .findOne({
        result_id: result_id,
        school_id: req.auth.school_id
      });

    if (!existingResult) {
      return res.status(404).json({
        success: false,
        message: "Result not found"
      });
    }

    // -----------------------------------------
    // Find authorized exam
    // -----------------------------------------

    const exam = await getAuthorizedExam(
      db,
      req,
      existingResult.exam_id
    );

    if (!exam) {
      return res.status(403).json({
        success: false,
        message:
          "You are not authorized to modify this result"
      });
    }

    if (marks < 0 || marks > exam.total_marks) {
      return res.status(400).json({
        success: false,
        message:
          `Marks must be between 0 and ${exam.total_marks}`
      });
    }

    const percentage =
      Number(
        ((marks / exam.total_marks) * 100)
          .toFixed(2)
      );

    const grade =
      calculateGrade(percentage);

    const updateData = {
      marks_obtained: marks,
      total_marks: exam.total_marks,
      percentage,
      grade,
      updated_at: new Date()
    };

    if (remarks !== undefined) {
      updateData.remarks =
        remarks.trim();
    }

    const updatedResult =
      await db
        .collection("results")
        .findOneAndUpdate(
          {
            result_id: result_id,
            school_id: req.auth.school_id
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
        "Student result updated successfully",
      data: updatedResult
    });

  } catch (error) {
    console.error(
      "Update exam result error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to update student result"
    });
  }
};

export const getStudentResults = async (
  req,
  res
) => {
  try {
    const db = getDb();

    const { student_id } = req.params;

    const student = await db
      .collection("students")
      .findOne({
        student_id: student_id,
        school_id: req.auth.school_id,
        status: "active"
      });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    const results = await db
      .collection("results")
      .aggregate([
        {
          $match: {
            school_id: req.auth.school_id,
            student_id: student_id
          }
        },

        {
          $lookup: {
            from: "exams",
            localField: "exam_id",
            foreignField: "exam_id",
            as: "exam"
          }
        },

        {
          $unwind: {
            path: "$exam",
            preserveNullAndEmptyArrays: true
          }
        },

        {
          $lookup: {
            from: "subjects",
            localField: "exam.subject_id",
            foreignField: "subject_id",
            as: "subject"
          }
        },

        {
          $unwind: {
            path: "$subject",
            preserveNullAndEmptyArrays: true
          }
        },

        {
          $project: {
            _id: 0,

            result_id: 1,
            exam_id: 1,

            exam_title:
              "$exam.title",

            exam_type:
              "$exam.exam_type",

            exam_date:
              "$exam.exam_date",

            subject_name:
              "$subject.name",

            marks_obtained: 1,
            total_marks: 1,
            percentage: 1,
            grade: 1,
            remarks: 1
          }
        },

        {
          $sort: {
            exam_date: -1
          }
        }
      ])
      .toArray();

    return res.status(200).json({
      success: true,

      data: {
        student: {
          student_id: student.student_id,
          student_name: student.student_name,
          class_id: student.class_id
        },

        results
      }
    });

  } catch (error) {
    console.error(
      "Get student results error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to retrieve student results"
    });
  }
};