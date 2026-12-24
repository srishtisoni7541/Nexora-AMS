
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

// Photon Geocoding Proxy

app.get("/api/v1/geocode/search", async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || typeof q !== "string") {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      });
    }

    const url = new URL("https://photon.komoot.io/api/");
    url.searchParams.set("q", q);
    url.searchParams.set("limit", "5");
    url.searchParams.set("lang", "en");

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Photon returned ${response.status}`);
    }

    const data = await response.json();

    res.json(data);
  } catch (error) {
    console.error("Geocoding search error:", error);

    res.status(502).json({
      success: false,
      message: "Unable to search address",
    });
  }
});

app.get("/api/v1/geocode/reverse", async (req, res) => {
  try {
    const { lat, lon } = req.query;

    if (
      lat === undefined ||
      lon === undefined ||
      !Number.isFinite(Number(lat)) ||
      !Number.isFinite(Number(lon))
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid latitude and longitude are required",
      });
    }

    const url = new URL("https://photon.komoot.io/reverse/");
    url.searchParams.set("lat", lat);
    url.searchParams.set("lon", lon);
    url.searchParams.set("lang", "en");

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Photon returned ${response.status}`);
    }

    const data = await response.json();

    res.json(data);
  } catch (error) {
    console.error("Reverse geocoding error:", error);

    res.status(502).json({
      success: false,
      message: "Unable to fetch address",
    });
  }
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
