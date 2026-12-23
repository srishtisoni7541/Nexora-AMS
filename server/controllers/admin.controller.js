import { createCompanyPolicyService, createDepartmentService, createEmployeeService, createOfficeService, deleteDepartmentService, deleteEmployeeService, deleteManagerService, deleteOfficeService, getCompanyPolicyService, getDepartmentByIdService, getDepartmentsService, getDepartmentUsersService, getEmployeeByIdService, getEmployeesService, getManagerByIdService, getManagersService, getOfficesService, updateCompanyPolicyService, updateDepartmentService, updateDepartmentStatusService, updateEmployeeService, updateEmployeeStatusService, updateManagerService, updateManagerStatusService, updateOfficeService, updateOfficeStatusService } from "../services/admin.service.js";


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
    console.log(req.body);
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



export const createDepartmentController = async (
  req,
  res,
  next
) => {
  try {
    const department = await createDepartmentService(
      req.body,
      req.user.organization,
      req.user._id
    );

    return res.status(201).json({
      success: true,
      message: "Department created successfully",
      data: department,
    });
  } catch (error) {
    next(error);
  }
};



export const getDepartmentsController = async (req, res, next) => {
  try {
    const result = await getDepartmentsService(
      req.user.organization,
      req.query
    );

    return res.status(200).json({
      success: true,
      message: "Departments fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};


export const getDepartmentUsersController = async (
  req,
  res,
  next
) => {
  try {
    const result = await getDepartmentUsersService(
      req.params.departmentId,
      req.user.organization,
      req.query
    );

    return res.status(200).json({
      success: true,
      message: "Department users fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};



export const getDepartmentByIdController = async (
  req,
  res,
  next
) => {
  try {
    const department = await getDepartmentByIdService(
      req.params.id,
      req.user.organization
    );

    return res.status(200).json({
      success: true,
      message: "Department details fetched successfully",
      data: department,
    });
  } catch (error) {
    next(error);
  }
};



export const updateDepartmentController = async (
  req,
  res,
  next
) => {
  try {
    const department = await updateDepartmentService(
      req.params.id,
      req.user.organization,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Department updated successfully",
      data: department,
    });
  } catch (error) {
    next(error);
  }
};


export const updateDepartmentStatusController = async (
  req,
  res,
  next
) => {
  try {
    const department = await updateDepartmentStatusService(
      req.params.id,
      req.user.organization,
      req.body.isActive
    );

    return res.status(200).json({
      success: true,
      message: department.isActive
        ? "Department activated successfully"
        : "Department deactivated successfully",
      data: department,
    });
  } catch (error) {
    next(error);
  }
};


export const deleteDepartmentController = async (
  req,
  res,
  next
) => {
  try {
    const department = await deleteDepartmentService(
      req.params.id,
      req.user.organization
    );

    return res.status(200).json({
      success: true,
      message: "Department deleted successfully",
      data: department,
    });
  } catch (error) {
    next(error);
  }
};



export const createOfficeController = async (req, res, next) => {
  try {
    const office = await createOfficeService(
      req.body,
      req.user.organization,
      req.user._id
    );

    return res.status(201).json({
      success: true,
      message: "Office created successfully",
      data: office,
    });
  } catch (error) {
    next(error);
  }
};


export const getOfficesController = async (req, res, next) => {
  try {
    const result = await getOfficesService(
      req.user.organization,
      req.query
    );

    return res.status(200).json({
      success: true,
      message: "Offices fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const updateOfficeController = async (req, res, next) => {
  try {
    const office = await updateOfficeService(
      req.params.id,
      req.user.organization,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Office updated successfully",
      data: office,
    });
  } catch (error) {
    next(error);
  }
};


export const updateOfficeStatusController = async (
  req,
  res,
  next
) => {
  try {
    const office = await updateOfficeStatusService(
      req.params.id,
      req.user.organization,
      req.body.isActive
    );

    return res.status(200).json({
      success: true,
      message: office.isActive
        ? "Office activated successfully"
        : "Office deactivated successfully",
      data: office,
    });
  } catch (error) {
    next(error);
  }
};


export const deleteOfficeController = async (
  req,
  res,
  next
) => {
  try {
    const office = await deleteOfficeService(
      req.params.id,
      req.user.organization
    );

    return res.status(200).json({
      success: true,
      message: "Office deleted successfully",
      data: office,
    });
  } catch (error) {
    next(error);
  }
};


export const createCompanyPolicyController = async (
  req,
  res,
  next
) => {
  try {
    const policy = await createCompanyPolicyService(
      req.body,
      req.user.organization,
      req.user._id
    );

    return res.status(201).json({
      success: true,
      message: "Company policy created successfully",
      data: policy,
    });
  } catch (error) {
    next(error);
  }
};


export const getCompanyPolicyController = async (req, res, next) => {
  try {
    const policy = await getCompanyPolicyService(
      req.user.organization
    );

    return res.status(200).json({
      success: true,
      message: "Company policy fetched successfully",
      data: policy,
    });
  } catch (error) {
    next(error);
  }
};


export const updateCompanyPolicyController = async (
  req,
  res,
  next
) => {
  try {
    const policy = await updateCompanyPolicyService(
      req.user.organization,
      req.user._id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Company policy updated successfully",
      data: policy,
    });
  } catch (error) {
    next(error);
  }
};

