import { createEmployeeService, deleteEmployeeService, deleteManagerService, getEmployeeByIdService, getEmployeesService, getManagerByIdService, getManagersService, updateEmployeeService, updateEmployeeStatusService, updateManagerService, updateManagerStatusService } from "../services/admin.service.js";


export const createEmployeeController = async (req, res, next) => {
  try {
    const employee = await createEmployeeService(
      req.body,
      req.user.organization
    );

    return res.status(201).json({
      success: true,
      message: "Employee created successfully",
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};

export const getEmployeesController = async (req, res, next) => {
  try {
    const result = await getEmployeesService(
      req.user.organization,
      req.query
    );

    return res.status(200).json({
      success: true,
      message: "Employees fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getEmployeeByIdController = async (req, res, next) => {
  try {
    const employee = await getEmployeeByIdService(
      req.params.id,
      req.user.organization
    );

    return res.status(200).json({
      success: true,
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};

export const updateEmployeeController = async (req, res, next) => {
  try {
    const employee = await updateEmployeeService(
      req.params.id,
      req.user.organization,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Employee updated successfully",
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};

export const updateEmployeeStatusController = async (req, res, next) => {
  try {
    const employee = await updateEmployeeStatusService(
      req.params.id,
      req.user.organization,
      req.body.isActive
    );

    return res.status(200).json({
      success: true,
      message: `Employee ${employee.isActive ? "activated" : "deactivated"} successfully`,
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteEmployeeController = async (req, res, next) => {
  try {
    const employee = await deleteEmployeeService(
      req.params.id,
      req.user.organization
    );

    return res.status(200).json({
      success: true,
      message: "Employee archived successfully",
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};



export const getManagersController = async (req, res, next) => {
  try {
    const result = await getManagersService(
      req.user.organization,
      req.query
    );

    return res.status(200).json({
      success: true,
      message: "Managers fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getManagerByIdController = async (req, res, next) => {
  try {
    const manager = await getManagerByIdService(
      req.params.id,
      req.user.organization
    );

    return res.status(200).json({
      success: true,
      message: "Manager details fetched successfully",
      data: manager,
    });
  } catch (error) {
    next(error);
  }
};


export const updateManagerController = async (req, res, next) => {
  try {
    const manager = await updateManagerService(
      req.params.id,
      req.user.organization,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Manager updated successfully",
      data: manager,
    });
  } catch (error) {
    next(error);
  }
};


export const updateManagerStatusController = async (
  req,
  res,
  next
) => {
  try {
    const manager = await updateManagerStatusService(
      req.params.id,
      req.user.organization,
      req.body.isActive
    );

    return res.status(200).json({
      success: true,
      message: manager.isActive
        ? "Manager activated successfully"
        : "Manager deactivated successfully",
      data: manager,
    });
  } catch (error) {
    next(error);
  }
};


export const deleteManagerController = async (req, res, next) => {
  try {
    const manager = await deleteManagerService(
      req.params.id,
      req.user.organization
    );

    return res.status(200).json({
      success: true,
      message: "Manager deleted successfully",
      data: manager,
    });
  } catch (error) {
    next(error);
  }
};