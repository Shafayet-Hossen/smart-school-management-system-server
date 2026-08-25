// import dotenv from "dotenv";
// dotenv.config();

// import app from "./server.js";
// import { connectDB } from "./database/mongodb.js";
// import { initializeDatabase } from "./database/setup.js";

// const PORT = process.env.PORT || 5000;

// const startServer = async () => {
//   try {
//     // Connect MongoDB
//     await connectDB();

//     // Initialize collections, indexes and seed data
//     await initializeDatabase();

//     // Start Express
//     app.listen(PORT, () => {
//       console.log(`Server running on http://localhost:${PORT}`);
//     });
//   } catch (error) {
//     console.error("Failed to start server:", error);
//     process.exit(1);
//   }
// };

// startServer();