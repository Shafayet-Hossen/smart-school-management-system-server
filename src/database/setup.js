// import { initializeCollections } from "./init.js";
import { initializeIndexes } from "./indexes.js";
// import { seedSubscriptionPlans } from "./seed.js";
import { getDb } from "./mongodb.js";

export const initializeDatabase = async () => {
  const db = getDb();

  console.log("Initializing database...");

  // await seedSubscriptionPlans();

  // Create collections if they do not already exist
  const existingCollections =
    await db
      .listCollections()
      .toArray();

  const collectionNames =
    existingCollections.map(
      (collection) => collection.name
    );
  const requiredCollections = [
    "schools",
    "users",
    "subscription_plans",
    "subscriptions",
    "classes",
    "sections",
    "subjects",
    "student_requests",
    "class_subjects",
    "parent_school_requests",
    "assignments",
    "assignment_submissions",
    "notifications",
    "students",
    "teachers",
    "parents",
    "exams",
    "results",
    "attendance",
    "fees",
    "predictive_performance",
    "ai_chat_logs",
    "messages",
  ];

  for (const collectionName of requiredCollections) {
    if (!collectionNames.includes(collectionName)) {
      await db.createCollection(collectionName);

      console.log(
        `Created collection: ${ collectionName }`
      );
    }
  }

  //Initialize Indexes after collections exist
  await initializeIndexes();

  console.log(
    "MongoDB collections initialized"
  );
};






