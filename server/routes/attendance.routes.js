
import express from "express";
import authMiddleware from "../middlewares/auth.middlware.js";
import authorizeRoles from "../middlewares/role.middleware.js";
import { checkInController, checkOutController, correctAttendanceController, endLunchController, getAdminAttendanceDashboardController, getMyAttendanceHistoryController, getMyTodayAttendanceController, getOrganizationAttendanceHistoryController, getPendingAutoCheckoutReviewsController, getUnresolvedExceptionsController, resolveAttendanceExceptionController, reviewAutoCheckoutController, startLunchController, trackLocationController } from "../controllers/attendance.controller.js";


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
  authorizeRoles("manager","admin"),
  getOrganizationAttendanceHistoryController
);

// Admin: pending auto-checkout reviews
router.get(
  "/admin/pending-reviews",
  authorizeRoles("admin"),
  getPendingAutoCheckoutReviewsController
);

// Admin: approve or reject auto-checkout
router.patch(
  "/admin/:attendanceId/sessions/:sessionId/review",
  authorizeRoles("admin"),
  reviewAutoCheckoutController
);

// Admin: get unresolved exceptions
router.get(
  "/admin/exceptions",
  authorizeRoles("admin"),
  getUnresolvedExceptionsController
);

// Admin: resolve attendance exception
router.patch(
  "/admin/:attendanceId/exceptions/:exceptionId/resolve",
  authorizeRoles("admin"),
  resolveAttendanceExceptionController
);

router.get(
  "/admin/dashboard",
  authorizeRoles("admin"),
  getAdminAttendanceDashboardController
);

router.patch(
  "/admin/:attendanceId/sessions/:sessionId/correction",
  authorizeRoles("admin"),
  correctAttendanceController
);


router.get(
  "/me/today",
  authorizeRoles("employee", "manager"),
  getMyTodayAttendanceController
);
export default router;
