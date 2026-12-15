
import { Router } from "express";
import onboardingMiddleware from "../middlewares/onboarding.middleware.js";
import { createOrganizationController } from "../controllers/organisation.controller.js";
const router = Router();

// Create Organization + Initial Admin
router.post(
  "/",
  createOrganizationController
);

export default router;
