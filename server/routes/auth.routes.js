import { Router } from "express";

import {
  loginController,
  logoutController,
  getCurrentUserController,
  changePasswordController,
  updateMyProfileController,
} from "../controllers/auth.controller.js";
import authMiddleware from "../middlewares/auth.middlware.js";

const router = Router();

// Public route
router.post("/login", loginController);

// Protected routes
router.use(authMiddleware);

router.post("/logout", logoutController);
router.patch("/me", updateMyProfileController);
router.get("/me", getCurrentUserController);
router.patch("/change-password", changePasswordController);

export default router;
