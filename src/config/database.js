import { getDB } from "./db.js";

export const getCollection = (collectionName) => {
  const db = getDB();

  return db.collection(collectionName);
};