
import { Router } from "express";
import authMiddleware from "../middlewares/auth.middlware.js";
import authorizeRoles from "../middlewares/role.middleware.js";
import { createCompanyPolicyController, createDepartmentController, createEmployeeController, createOfficeController, deleteDepartmentController, deleteEmployeeController, deleteManagerController, deleteOfficeController, getCompanyPolicyController, getDepartmentByIdController, getDepartmentsController, getDepartmentUsersController, getEmployeeByIdController, getEmployeesController, getManagerByIdController, getManagersController, getOfficesController, updateCompanyPolicyController, updateDepartmentController, updateDepartmentStatusController, updateEmployeeController, updateEmployeeStatusController, updateManagerController, updateManagerStatusController, updateOfficeController, updateOfficeStatusController } from "../controllers/admin.controller.js";




const router = Router();

// All routes below require Admin authentication
router.use(authMiddleware, authorizeRoles("admin"));

router.post("/employees", createEmployeeController);

router.get("/employees", getEmployeesController);

router.get("/employees/:id", getEmployeeByIdController);

router.patch("/employees/:id", updateEmployeeController);

router.patch("/employees/:id/status", updateEmployeeStatusController);

router.delete("/employees/:id", deleteEmployeeController);



// manager routes
router.get("/managers", getManagersController);
router.get("/managers/:id", getManagerByIdController);
router.patch("/managers/:id", updateManagerController);
router.patch("/managers/:id/status", updateManagerStatusController);
router.delete("/managers/:id", deleteManagerController);


//department routes


router.post("/departments", createDepartmentController);
router.get("/departments", getDepartmentsController);
router.get("/departments/:departmentId/users", getDepartmentUsersController);
router.get("/departments/:id", getDepartmentByIdController);
router.patch("/departments/:id", updateDepartmentController);
router.patch("/departments/:id/status", updateDepartmentStatusController);
router.delete("/departments/:id", deleteDepartmentController);


// office routes
router.post("/offices", createOfficeController);
router.get("/offices", getOfficesController);
router.patch("/offices/:id", updateOfficeController);
router.patch("/offices/:id/status", updateOfficeStatusController);
router.delete("/offices/:id", deleteOfficeController);

//company policy routes

router.post("/company-policy", createCompanyPolicyController);
router.get("/company-policy", getCompanyPolicyController);
router.patch("/company-policy", updateCompanyPolicyController);

export default router;
