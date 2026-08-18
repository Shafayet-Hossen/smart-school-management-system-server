import { getDb } from "../database/mongodb.js";
import crypto from "node:crypto";

const USERS_COLLECTION = "users";

/**
 * Find a user by Firebase UID.
 */
export const findUserByFirebaseUid = async (
  firebaseUid
) => {
  const db = getDb();

  return db
    .collection(USERS_COLLECTION)
    .findOne({
      firebase_uid: firebaseUid,
    });
};

/**
 * Find a user by user ID.
 */
export const findUserById = async (userId) => {
  const db = getDb();

  return db
    .collection(USERS_COLLECTION)
    .findOne({
      user_id: userId,
    });
};

/**
 * Create a new application user.
 */
export const createUser = async ({
  firebaseUid,
  email,
  fullName,
  schoolId = null,
  role = "student",
}) => {
  const db = getDb();

  const now = new Date();

  const user = {
    user_id: `USR-${crypto.randomUUID()}`,
    firebase_uid: firebaseUid,
    email: email.toLowerCase().trim(),
    full_name: fullName?.trim() || "",
    school_id: schoolId,
    role,
    status: "active",
    created_at: now,
    updated_at: now,
  };

  await db
    .collection(USERS_COLLECTION)
    .insertOne(user);

  return user;
};

export const updateUserLastLogin = async (
  userId
) => {
  const db = getDb();

  await db
    .collection(USERS_COLLECTION)
    .updateOne(
      {
        user_id: userId,
      },
      {
        $set: {
          last_login_at: new Date(),
          updated_at: new Date(),
        },
      }
    );
};

export const updateUser = async (
  userId,
  updateData
) => {
  const db = getDb();

  const allowedFields = {};

  if (updateData.full_name !== undefined) {
    allowedFields.full_name =
      updateData.full_name.trim();
  }

  if (updateData.email !== undefined) {
    allowedFields.email =
      updateData.email
        .toLowerCase()
        .trim();
  }

  if (updateData.status !== undefined) {
    allowedFields.status =
      updateData.status;
  }

  allowedFields.updated_at = new Date();

  await db
    .collection(USERS_COLLECTION)
    .updateOne(
      {
        user_id: userId,
      },
      {
        $set: allowedFields,
      }
    );

  return findUserById(userId);
};
