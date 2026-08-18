import { ObjectId } from "mongodb";
import { getDb } from "../database/mongodb";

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

