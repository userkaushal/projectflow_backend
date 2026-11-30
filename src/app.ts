import express from "express";
import cors from "cors";
import porjectRoutes from "./routes/project.routes.js";
import taskRoutes from "./routes/task.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import errorMiddleware from "./middleware/error.middleware.js";

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  })
);

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Project Management API is running",
  });
});

// Project routes
app.use("/api/projects", porjectRoutes);
// Task routes
app.use("/api/tasks", taskRoutes);
// Dashboard routes
app.use("/api/dashboard", dashboardRoutes);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
  });
});

// Global error handler (must be registered last)
app.use(errorMiddleware);

export default app;
