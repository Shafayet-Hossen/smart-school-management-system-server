import { getDb } from "../database/mongodb.js";

export const getAuthorizedParentChild = async (
  req,
  student_id
) => {
  const db = getDb();

  const parent = await db
    .collection("parents")
    .findOne({
      school_id: req.auth.school_id,
      user_id: req.auth.user_id,
      status: "active"
    });
    // console.log("Parent:",parent)
 
    if (!parent) {
    return {
      parent: null,
      student: null
    };
  }

  const hasAccess =
    Array.isArray(parent.student_ids) &&
    parent.student_ids.includes(student_id);
  
    console.log("hasAccess",hasAccess);

  if (!hasAccess) {
    return {
      parent,
      student: null
    };
  }

  const student = await db
    .collection("students")
    .findOne({
      school_id: req.auth.school_id,
      student_id: student_id
    });
    console.log("Student:",student);
  return {
    parent,
    student
  };
};

