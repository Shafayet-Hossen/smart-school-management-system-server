import express from "express";
import cors from "cors";
// import dotenv from "dotenv";
import "dotenv/config";
import "./config/firebase-admin.js"
import { connectDB } from "./database/mongodb.js";
import {initializeDatabase} from "./database/setup.js";
import healthRoutes from "./routes/health.routes.js";
import authTestRoutes from "./routes/auth-test.routes.js";
import firebaseTest from "./routes/firebase-test.routes.js";
import authRoutes from "./routes/auth.routes.js";
import rbacTestRoutes from "./routes/rbac-test.routes.js";
import studentRoutes from "./routes/student.routes.js";
import teacherRoutes from "./routes/teacher.routes.js";
import subjectRoutes from "./routes/subject.routes.js";
import classRoutes from "./routes/class.routes.js";
import classSubjectRoutes from "./routes/classSubject.routes.js";
import examRoutes from "./routes/exam.routes.js";
import resultRoutes from "./routes/result.routes.js";
import assignmentRoutes from "./routes/assignment.routes.js";
import assignemntSubmissionRoutes from "./routes/assignmentSubmission.routes.js";
import studentDashboardRoutes from "./routes/studentDashboard.routes.js";
import attendanceRoutes from "./routes/attendance.routes.js";
import attendanceAnalyticsRoutes from "./routes/attendanceAnalytics.routes.js";
import parentRoutes from "./routes/parent.routes.js";
import parentDashboardRoutes from "./routes/parentDashboard.routes.js";
import schoolAdminRoutes from "./routes/school_admin.routes.js";



// dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use("/api/health",healthRoutes);

app.use("/api/v1/auth-test", authTestRoutes);

app.use("/api/health/firebase",firebaseTest);

app.use("/api/v1/auth", authRoutes);

app.use("/api/v1/rbac-test",rbacTestRoutes);

app.use("/api/v1/school-admin",schoolAdminRoutes)

app.use("/api/v1/students",studentRoutes);

app.use("/api/v1/teachers",teacherRoutes);

app.use("/api/v1/classes",classRoutes);

app.use("/api/v1/subjects",subjectRoutes);

app.use("/api/v1/class-subjects",classSubjectRoutes);

app.use("/api/v1/exams",examRoutes);

app.use("/api/v1/exam-results",resultRoutes);

app.use("/api/v1/assignments",assignmentRoutes);

app.use("/api/v1/assignment-submissions",assignemntSubmissionRoutes);

app.use("/api/v1/student",studentDashboardRoutes);

app.use("/api/v1/attendance",attendanceRoutes);

app.use("/api/v1/attendance-analytics",attendanceAnalyticsRoutes)

app.use("/api/v1/parents",parentRoutes);

app.use("/api/v1/parent-dashboard",parentDashboardRoutes);

// app.use("/api/v1/schools",schoolRoutes);

// app.use("/api/v1/attendance",attendanceRoutes);

// app.use("/api/v1/exams",examRoutes);

// app.use("/api/v1/results",resultRoutes);

// app.use("/api/v1/fees",feeRoutes);

// app.use("/api/v1/performance",performanceRoutes);

// app.use("/api/v1/chat",chatRoutes);

// Basic route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Smart School SaaS API is running",
  });
});


// Start server
const startServer = async () => {
  try {
    await connectDB();

    await initializeDatabase();

    app.listen(PORT, () => {
      console.log(
        `Server running on http://localhost:${PORT}`
      );
    });
  } catch (error) {
    console.error(
      "Failed to start server:",
      error
    );
    process.exit(1);
  }
};

startServer();


// export default app;