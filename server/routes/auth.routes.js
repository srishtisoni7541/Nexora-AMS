
import { Router } from "express";

import {
  loginController,
  logoutController,
  getCurrentUserController,
  changePasswordController,
  updateMyProfileController,
} from "../controllers/auth.controller.js";

import authMiddleware from "../middlewares/auth.middlware.js";
import uploadProfile from "../middlewares/uploadProfile.middleware.js";

const router = Router();

// Public
router.post("/login", loginController);

// Protected
router.use(authMiddleware);

router.post("/logout", logoutController);

router.get("/me", getCurrentUserController);

// Profile update with optional image upload
router.patch(
  "/me",
  uploadProfile.single("profileImage"),
  updateMyProfileController
);

router.patch("/change-password", changePasswordController);

export default router;
