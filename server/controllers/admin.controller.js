import { createEmployeeService, deleteEmployeeService, getEmployeeByIdService, getEmployeesService, updateEmployeeService, updateEmployeeStatusService } from "../services/admin.service.js";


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
