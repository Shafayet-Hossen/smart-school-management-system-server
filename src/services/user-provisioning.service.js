import {
  findUserByFirebaseUid,
  createUser,
} from "../repositories/user.repository.js";

/**
 * Provision an authenticated Firebase user
 * into the application's MongoDB users collection.
 */
export const provisionUser = async ({
  firebase_user,
  school_id,
  role,
  full_name,
}) => {
  if (!firebase_user?.uid) {
    throw new Error(
      "Firebase user UID is required"
    );
  }

  if (!firebaseUser.email) {
    throw new Error(
      "Firebase user email is required"
    );
  }

  // ----------------------------------------
  // Check whether application user exists
  // ----------------------------------------

  const existingUser =
    await findUserByFirebaseUid(
      firebaseUser.uid
    );

  if (existingUser) {
    return {
      created: false,
      user: existingUser,
    };
  }

  // ----------------------------------------
  // Validate required provisioning data
  // ----------------------------------------

  if (!schoolId) {
    throw new Error(
      "schoolId is required for provisioning"
    );
  }

  if (!role) {
    throw new Error(
      "role is required for provisioning"
    );
  }

  // ----------------------------------------
  // Create application user
  // ----------------------------------------

  const user = await createUser({
    firebaseUid: firebaseUser.uid,
    email: firebaseUser.email,
    fullName:
      fullName ||
      firebaseUser.name ||
      "",
    schoolId,
    role,
  });

  return {
    created: true,
    user,
  };
};