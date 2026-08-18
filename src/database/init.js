import { getDB } from "../config/db.js";
import { COLLECTIONS } from "./collections.js";

export const initializeCollections = async () => {
  const db = getDB();

  const existingCollections = await db
    .listCollections()
    .toArray();

  const existingNames = new Set(
    existingCollections.map((collection) => collection.name)
  );

  for (const collectionName of Object.values(COLLECTIONS)) {
    if (!existingNames.has(collectionName)) {
      await db.createCollection(collectionName);

      console.log(
        `Created collection: ${collectionName}`
      );
    }
  }

  console.log("MongoDB collections initialized");
};