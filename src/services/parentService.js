import { ObjectId } from "mongodb";
import { getDb } from "../database/mongodb.js";

export const createParent = async (user, data) => {
  const db = getDb();

  // ---------------------------------------
  // Validation
  // ---------------------------------------

  if (!data.first_name?.trim()) {
    const error = new Error("First name is required.");
    error.statusCode = 400;
    throw error;
  }

  if (!data.last_name?.trim()) {
    const error = new Error("Last name is required.");
    error.statusCode = 400;
    throw error;
  }

  if (!data.phone?.trim()) {
    const error = new Error("Phone number is required.");
    error.statusCode = 400;
    throw error;
  }

  if (!data.relationship) {
    const error = new Error("Relationship is required.");
    error.statusCode = 400;
    throw error;
  }

  if (
    !Array.isArray(data.student_ids) ||
    data.student_ids.length === 0
  ) {
    const error = new Error(
      "At least one student must be selected."
    );

    error.statusCode = 400;
    throw error;
  }

  // ---------------------------------------
  // Validate Student IDs
  // ---------------------------------------

  const studentObjectIds = [];

  for (const studentId of data.student_ids) {
    if (!ObjectId.isValid(studentId)) {
      const error = new Error(
        `Invalid student ID: ${studentId}`
      );

      error.statusCode = 400;
      throw error;
    }

    studentObjectIds.push(
      new ObjectId(studentId)
    );
  }

  // ---------------------------------------
  // Verify Students Belong to School
  // ---------------------------------------

  const students = await db
    .collection("students")
    .find({
      _id: { $in: studentObjectIds },
      school_id: user.school_id,
    })
    .toArray();

  if (students.length !== studentObjectIds.length) {
    const error = new Error(
      "One or more selected students do not belong to your school."
    );

    error.statusCode = 403;
    throw error;
  }

  // ---------------------------------------
  // Create Parent
  // ---------------------------------------

  const parent = {
    school_id: user.school_id,

    first_name: data.first_name.trim(),

    last_name: data.last_name.trim(),

    email:
      data.email?.trim().toLowerCase() || "",

    phone: data.phone.trim(),

    gender: data.gender?.trim() || "",

    occupation:
      data.occupation?.trim() || "",

    relationship:
      data.relationship.trim(),

    address:
      data.address?.trim() || "",

    // References to students
    student_ids: studentObjectIds,

    status: data.status || "active",

    // Parent has not created Firebase account yet
    registration_status: "not_registered",

    firebase_uid: null,

    created_at: new Date(),

    updated_at: new Date(),
  };

  // ---------------------------------------
  // Insert
  // ---------------------------------------

  const result = await db
    .collection("parents")
    .insertOne(parent);

  return {
    _id: result.insertedId,
    ...parent,
  };
};

export const getParents = async (user, filters = {}) => {
  const db = getDb();

  const query = {
    school_id: user.school_id,
  };

  /**
   * Search
   */
  if (filters.search?.trim()) {
    const search = filters.search.trim();

    query.$or = [
      {
        first_name: {
          $regex: search,
          $options: "i",
        },
      },
      {
        last_name: {
          $regex: search,
          $options: "i",
        },
      },
      {
        email: {
          $regex: search,
          $options: "i",
        },
      },
      {
        phone: {
          $regex: search,
          $options: "i",
        },
      },
    ];
  }

  /**
   * Relationship filter
   */
  if (filters.relationship?.trim()) {
    query.relationship = filters.relationship.trim();
  }

  /**
   * Status filter
   */
  if (filters.status?.trim()) {
    query.status = filters.status.trim();
  }

  /**
   * Registration status filter
   */
  if (filters.registration_status?.trim()) {
    query.registration_status =
      filters.registration_status.trim();
  }

  const parents = await db
    .collection("parents")
    .aggregate([
      {
        $match: query,
      },

      {
        $lookup: {
          from: "students",
          localField: "student_ids",
          foreignField: "_id",
          as: "students",
        },
      },

      {
        $project: {
          first_name: 1,
          last_name: 1,
          email: 1,
          phone: 1,
          gender: 1,
          occupation: 1,
          relationship: 1,
          address: 1,
          status: 1,
          registration_status: 1,
          firebase_uid: 1,
          student_ids: 1,
          students: {
            _id: 1,
            student_id: 1,
            first_name: 1,
            last_name: 1,
            class_name: 1,
            section_name: 1,
            roll_number: 1,
          },
          created_at: 1,
          updated_at: 1,
        },
      },

      {
        $sort: {
          created_at: -1,
        },
      },
    ])
    .toArray();

  return parents;
};

export const getParentById = async (
  user,
  parentId
) => {
  const db = getDb();

  if (!ObjectId.isValid(parentId)) {
    const error = new Error("Invalid parent ID.");
    error.statusCode = 400;
    throw error;
  }

  const parent = await db
    .collection("parents")
    .aggregate([
      {
        $match: {
          _id: new ObjectId(parentId),
          school_id: user.school_id,
        },
      },

      {
        $lookup: {
          from: "students",
          localField: "student_ids",
          foreignField: "_id",
          as: "students",
        },
      },

      {
        $project: {
          first_name: 1,
          last_name: 1,
          email: 1,
          phone: 1,
          gender: 1,
          occupation: 1,
          relationship: 1,
          address: 1,
          status: 1,
          registration_status: 1,
          firebase_uid: 1,
          student_ids: 1,
          students: {
            _id: 1,
            student_id: 1,
            first_name: 1,
            last_name: 1,
            class_name: 1,
            section_name: 1,
            roll_number: 1,
          },
          created_at: 1,
          updated_at: 1,
        },
      },
    ])
    .toArray();

  if (parent.length === 0) {
    const error = new Error("Parent not found.");
    error.statusCode = 404;
    throw error;
  }

  return parent[0];
};

export const deleteParent = async (
  user,
  parentId
) => {
  const db = getDb();

  if (!ObjectId.isValid(parentId)) {
    const error = new Error("Invalid parent ID.");
    error.statusCode = 400;
    throw error;
  }

  const parent = await db
    .collection("parents")
    .findOne({
      _id: new ObjectId(parentId),
      school_id: user.school_id,
    });

  if (!parent) {
    const error = new Error("Parent not found.");
    error.statusCode = 404;
    throw error;
  }

  /**
   * Don't delete a registered parent.
   *
   * This protects an already-created account.
   */
  if (
    parent.registration_status === "registered"
  ) {
    const error = new Error(
      "Registered parents cannot be deleted."
    );
    error.statusCode = 400;
    throw error;
  }

  await db
    .collection("parents")
    .deleteOne({
      _id: new ObjectId(parentId),
      school_id: user.school_id,
    });

  return true;
};