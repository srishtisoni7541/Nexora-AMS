
import express from "express";
import authMiddleware from "../middlewares/auth.middlware.js";
import authorizeRoles from "../middlewares/role.middleware.js";
import { checkGeofenceController } from "../controllers/geofence.controller.js";

const router = express.Router();

router.post(
  "/check",
  authMiddleware,
  authorizeRoles("employee", "manager"),
  checkGeofenceController
);

export default router;
