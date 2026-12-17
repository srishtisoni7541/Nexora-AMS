
import express from "express";
import authMiddleware from "../middlewares/auth.middlware.js";
import authorizeRoles from "../middlewares/role.middleware.js";
import { checkInController, checkOutController, endLunchController, getMyAttendanceHistoryController, getOrganizationAttendanceHistoryController, startLunchController, trackLocationController } from "../controllers/attendance.controller.js";


const router = express.Router();

router.use(authMiddleware);

router.post(
  "/check-in",
  authorizeRoles("employee", "manager"),
  checkInController
);

router.post(
  "/track-location",
  authorizeRoles("employee", "manager"),
  trackLocationController
);

router.post(
  "/check-out",
  authorizeRoles("employee", "manager"),
  checkOutController
);

router.post(
  "/start-lunch",
  authorizeRoles("employee", "manager"),
  startLunchController
);

router.post(
  "/end-lunch",
  authorizeRoles("employee", "manager"),
  endLunchController
);

router.get(
  "/my-history",
  authorizeRoles("employee", "manager"),
  getMyAttendanceHistoryController
);

router.get(
  "/organization-history",
  authorizeRoles("manager"),
  getOrganizationAttendanceHistoryController
);

export default router;
