import { getDb } from "../database/mongodb.js";

export const getCollection = (collectionName) => {
  const db = getDb();

  return db.collection(collectionName);
};