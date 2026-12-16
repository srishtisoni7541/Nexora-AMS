
import { Router } from "express";
import authMiddleware from "../middlewares/auth.middlware.js";
import authorizeRoles from "../middlewares/role.middleware.js";
import { createEmployeeController, deleteEmployeeController, deleteManagerController, getEmployeeByIdController, getEmployeesController, getManagerByIdController, getManagersController, updateEmployeeController, updateEmployeeStatusController, updateManagerController, updateManagerStatusController } from "../controllers/admin.controller.js";




const router = Router();

// All routes below require Admin authentication
router.use(authMiddleware, authorizeRoles("admin"));

router.post("/employees", createEmployeeController);

router.get("/employees", getEmployeesController);

router.get("/employees/:id", getEmployeeByIdController);

router.patch("/employees/:id", updateEmployeeController);

router.patch("/employees/:id/status", updateEmployeeStatusController);

router.delete("/employees/:id", deleteEmployeeController);
router.get("/managers", getManagersController);
router.get("/managers/:id", getManagerByIdController);
router.patch("/managers/:id", updateManagerController);
router.patch("/managers/:id/status", updateManagerStatusController);
router.delete("/managers/:id", deleteManagerController);

export default router;
