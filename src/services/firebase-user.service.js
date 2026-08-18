import { firebaseAuth } from "../config/firebase-admin.js";

export const createFirebaseUser = async ({
  email,
  password,
  displayName,
}) => {
  const userRecord = await firebaseAuth.createUser({
    email,
    password,
    displayName,
    emailVerified: false,
    disabled: false,
  });

  return userRecord;
};

export const deleteFirebaseUser = async (
  firebaseUid
) => {
  await firebaseAuth.deleteUser(firebaseUid);
};