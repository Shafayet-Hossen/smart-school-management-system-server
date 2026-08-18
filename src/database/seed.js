import { getDB } from "../config/db.js";
import { COLLECTIONS } from "./collections.js";

export const seedSubscriptionPlans = async () => {
  const db = getDB();

  const plans = [
    {
      plan_id: "free",
      plan_name: "Free",
      price: 0,
      billing_cycle: "monthly",
      max_students: 50,

      features: {
        face_attendance: false,
        predictive_analytics: false,
        ai_chatbot: false,
        online_payment: false,
      },

      status: "active",

      created_at: new Date(),
      updated_at: new Date(),
    },

    {
      plan_id: "standard",
      plan_name: "Standard",
      price: 1000,
      billing_cycle: "monthly",
      max_students: 500,

      features: {
        face_attendance: true,
        predictive_analytics: true,
        ai_chatbot: false,
        online_payment: true,
      },

      status: "active",

      created_at: new Date(),
      updated_at: new Date(),
    },

    {
      plan_id: "premium",
      plan_name: "Premium",
      price: 2500,
      billing_cycle: "monthly",
      max_students: 2000,

      features: {
        face_attendance: true,
        predictive_analytics: true,
        ai_chatbot: true,
        online_payment: true,
      },

      status: "active",

      created_at: new Date(),
      updated_at: new Date(),
    },
  ];

  const collection = db.collection(
    COLLECTIONS.SUBSCRIPTION_PLANS
  );

  for (const plan of plans) {
    await collection.updateOne(
      { name: plan.name },
      {
        $setOnInsert: plan,
      },
      {
        upsert: true,
      }
    );
  }

  console.log("Subscription plans seeded");
};