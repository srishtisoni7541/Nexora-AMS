
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import env from "./config/env.js";

import errorMiddleware from "./middlewares/error.middleware.js";

import authRoutes from "./routes/auth.routes.js";
import organisationRoutes from "./routes/organisation.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import attendanceRoutes from "./routes/attendance.routes.js";
import geofenceRoutes from "./routes/geofence.routes.js";

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  })
);

// Request parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Request logging
if (env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Attendance Management API is running",
  });
});

// API Routes
app.use("/api/v1/auth", authRoutes);

app.use("/api/v1/organisation", organisationRoutes);

app.use("/api/v1/admin", adminRoutes);

app.use("/api/v1/attendance", attendanceRoutes);

app.use("/api/v1/geofence", geofenceRoutes);

// Error middleware (always last)
app.use(errorMiddleware);

export default app;
