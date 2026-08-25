// import { MongoClient } from "mongodb";
// import dotenv from "dotenv";

// dotenv.config();

// const uri = process.env.MONGODB_URI;
// const dbName = process.env.DB_NAME;

// if (!uri) {
//   throw new Error("MONGODB_URI is not defined");
// }

// if (!dbName) {
//   throw new Error("DB_NAME is not defined");
// }

// const client = new MongoClient(uri);

// let database;

// export const connectDB = async () => {
//   if (database) {
//     return database;
//   }

//   try {
//     await client.connect();

//     database = client.db(dbName);

//     await database.command({ ping: 1 });

//     console.log("MongoDB connected successfully");

//     return database;
//   } catch (error) {
//     console.error("MongoDB connection failed:", error.message);
//     process.exit(1);
//   }
// };

// export const getDB = () => {
//   if (!database) {
//     throw new Error("Database has not been connected");
//   }

//   return database;
// };

// export const closeDB = async () => {
//   await client.close();
//   database = null;
// };