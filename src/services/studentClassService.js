import { ObjectId } from "mongodb";
import { getDb } from "../database/mongodb.js";

export const getStudentClasses = async (user) => {
  const db = getDb();

  if (!user?.user_id) {
    throw new Error("Student ID is missing");
  }

  if (!user?.school_id) {
    throw new Error("School ID is missing");
  }

  const studentId = user.user_id;
  const schoolId = user.school_id;

  // ---------------------------------------
  // Find student profile
  // ---------------------------------------
  const student = await db.collection("students").findOne({
    _id: studentId,
    school_id: schoolId,
    status: "active",
  });

  if (!student) {
    throw new Error("Student profile not found");
  }

  if (!student.class_id) {
    return [];
  }

  // ---------------------------------------
  // Find enrolled class
  // ---------------------------------------
  const classData = await db.collection("classes").findOne({
    _id: student.class_id,
    school_id: schoolId,
    status: "active",
  });

  if (!classData) {
    return [];
  }

  // ---------------------------------------
  // Find student's section
  // ---------------------------------------
  let section = null;

  if (student.section_id) {
    section = await db.collection("sections").findOne({
      _id: student.section_id,
      school_id: schoolId,
      class_id: student.class_id,
      status: "active",
    });
  }

  // ---------------------------------------
  // Find section teacher
  // ---------------------------------------
  let teacher = null;

  if (section?.teacher_id) {
    teacher = await db.collection("users").findOne(
      {
        _id: section.teacher_id,
        school_id: schoolId,
        role: "teacher",
        status: "active",
      },
      {
        projection: {
          _id: 1,
          first_name: 1,
          last_name: 1,
          email: 1,
          phone: 1,
        },
      }
    );
  }

  return [
    {
      _id: classData._id,
      name: classData.name,
      description: classData.description || "",
      status: classData.status,

      section: section
        ? {
            _id: section._id,
            name: section.name,
            description: section.description || "",
            status: section.status,

            teacher: teacher
              ? {
                  _id: teacher._id,
                  name: `${teacher.first_name || ""} ${
                    teacher.last_name || ""
                  }`.trim(),
                  email: teacher.email || "",
                  phone: teacher.phone || "",
                }
              : null,
          }
        : null,
    },
  ];
};