
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/user.model.js";
import Department from "../models/department.model.js";

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// CREATE EMPLOYEE
export const createEmployeeService = async (data, organizationId) => {
  const {
    name,
    email,
    password,
    employeeCode,
    department,
    designation,
    phone,
  } = data;

  if (!name || !email || !password) {
    throw createError("Name, email and password are required");
  }

  if (password.length < 8) {
    throw createError("Password must be at least 8 characters");
  }

  const normalizedEmail = email.trim().toLowerCase();

  const existingEmployee = await User.findOne({
    email: normalizedEmail,
    organization: organizationId,
  });

  if (existingEmployee) {
    throw createError("Employee email already exists", 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const employee = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    employeeCode: employeeCode?.trim(),
    department,
    designation,
    phone,
    role: "employee",
    organization: organizationId,
  });
const employeeData = employee.toObject();

delete employeeData.passwordHash;
delete employeeData.tokenVersion;

return employeeData;
};

// GET ALL EMPLOYEES
export const getEmployeesService = async (
  organizationId,
  { page = 1, limit = 10, search = "", department = "" }
) => {
  page = Math.max(Number(page) || 1, 1);
  limit = Math.min(Math.max(Number(limit) || 10, 1), 100);

  const query = {
    organization: organizationId,
    role: "employee",
    isDeleted: false,
  };

  if (search.trim()) {
    query.$or = [
      { name: { $regex: search.trim(), $options: "i" } },
      { email: { $regex: search.trim(), $options: "i" } },
      { employeeCode: { $regex: search.trim(), $options: "i" } },
    ];
  }

  if (department.trim()) {
    query.department = department.trim();
  }

  const [employees, total] = await Promise.all([
    User.find(query)
      .select("-passwordHash -tokenVersion")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    User.countDocuments(query),
  ]);

  return {
    employees,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// GET SINGLE EMPLOYEE
export const getEmployeeByIdService = async (
  employeeId,
  organizationId
) => {
  if (!mongoose.isValidObjectId(employeeId)) {
    throw createError("Invalid employee ID");
  }

  const employee = await User.findOne({
    _id: employeeId,
    organization: organizationId,
    role: "employee",
    isDeleted: false,
  }).select("-passwordHash -tokenVersion");

  if (!employee) {
    throw createError("Employee not found", 404);
  }

  return employee;
};

// UPDATE EMPLOYEE
export const updateEmployeeService = async (
  employeeId,
  organizationId,
  data
) => {
  if (!mongoose.isValidObjectId(employeeId)) {
    throw createError("Invalid employee ID");
  }

  const allowedFields = [
    "name",
    "employeeCode",
    "department",
    "designation",
    "phone",
    "profileImage",
    "role",
  ];


  const updates = {};

  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      updates[field] = data[field];
    }
  }

  if (updates.name !== undefined && !updates.name.trim()) {
    throw createError("Name cannot be empty");
  }

  if (updates.employeeCode !== undefined) {
    updates.employeeCode = updates.employeeCode.trim();
  }

  const employee = await User.findOneAndUpdate(
    {
      _id: employeeId,
      organization: organizationId,
      role: "employee",
      isDeleted: false,
    },
    { $set: updates },
    {
      new: true,
      runValidators: true,
    }
  ).select("-passwordHash -tokenVersion");

  if (!employee) {
    throw createError("Employee not found", 404);
  }

  return employee;
};

// ACTIVATE / DEACTIVATE EMPLOYEE
export const updateEmployeeStatusService = async (
  employeeId,
  organizationId,
  isActive
) => {
  if (!mongoose.isValidObjectId(employeeId)) {
    throw createError("Invalid employee ID");
  }

  if (typeof isActive !== "boolean") {
    throw createError("isActive must be true or false");
  }

  const employee = await User.findOneAndUpdate(
    {
      _id: employeeId,
      organization: organizationId,
      role: "employee",
      isDeleted: false,
    },
    { $set: { isActive } },
    { new: true }
  ).select("-passwordHash -tokenVersion");

  if (!employee) {
    throw createError("Employee not found", 404);
  }

  return employee;
};

// SOFT DELETE EMPLOYEE
export const deleteEmployeeService = async (
  employeeId,
  organizationId
) => {
  if (!mongoose.isValidObjectId(employeeId)) {
    throw createError("Invalid employee ID");
  }

  const employee = await User.findOneAndUpdate(
    {
      _id: employeeId,
      organization: organizationId,
      role: "employee",
      isDeleted: false,
    },
    {
      $set: {
        isDeleted: true,
        isActive: false,
      },
    },
    { new: true }
  ).select("-passwordHash -tokenVersion");

  if (!employee) {
    throw createError("Employee not found", 404);
  }

  return employee;
};




export const getManagersService = async (
  organizationId,
  { page = 1, limit = 10, search = "" } = {}
) => {
  page = Math.max(1, Number(page) || 1);
  limit = Math.min(100, Math.max(1, Number(limit) || 10));

  const query = {
    organization: organizationId,
    role: "manager",
    isDeleted: { $ne: true },
  };

  if (search.trim()) {
    query.$or = [
      { name: { $regex: search.trim(), $options: "i" } },
      { email: { $regex: search.trim(), $options: "i" } },
      { employeeCode: { $regex: search.trim(), $options: "i" } },
    ];
  }

  const [managers, total] = await Promise.all([
    User.find(query)
      .select("-passwordHash -tokenVersion")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    User.countDocuments(query),
  ]);

  return {
    managers,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};



export const getManagerByIdService = async (
  managerId,
  organizationId
) => {
  if (!mongoose.isValidObjectId(managerId)) {
    throw createError("Invalid manager ID");
  }

  const manager = await User.findOne({
    _id: managerId,
    organization: organizationId,
    role: "manager",
    isDeleted: { $ne: true },
  }).select("-passwordHash -tokenVersion");

  if (!manager) {
    throw createError("Manager not found", 404);
  }

  return manager;
};



export const updateManagerService = async (
  managerId,
  organizationId,
  data
) => {
  if (!mongoose.isValidObjectId(managerId)) {
    throw createError("Invalid manager ID");
  }

  const allowedFields = [
    "name",
    "employeeCode",
    "department",
    "designation",
    "phone",
    "role",
  ];

  const updates = {};

  // Only allowed fields can be updated
  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      updates[field] = data[field];
    }
  }

  // Validate role
  if (
    updates.role !== undefined &&
    !["employee", "manager"].includes(updates.role)
  ) {
    throw createError("Only employee and manager roles are allowed");
  }

  // Validate name
  if (updates.name !== undefined) {
    updates.name = updates.name.trim();

    if (!updates.name) {
      throw createError("Name cannot be empty");
    }
  }

  // Validate employee code
  if (updates.employeeCode !== undefined) {
    updates.employeeCode = updates.employeeCode.trim();
  }

  // Find manager within the same organization
  const manager = await User.findOne({
    _id: managerId,
    organization: organizationId,
    role: "manager",
    isDeleted: { $ne: true },
  });

  if (!manager) {
    throw createError("Manager not found", 404);
  }

  // Invalidate old tokens if role changes
  if (updates.role && updates.role !== manager.role) {
    manager.tokenVersion += 1;
  }

  // Apply updates
  Object.assign(manager, updates);

  await manager.save();

  // Remove sensitive fields
  const managerData = manager.toObject();

  delete managerData.passwordHash;
  delete managerData.tokenVersion;

  return managerData;
};



export const updateManagerStatusService = async (
  managerId,
  organizationId,
  isActive
) => {
  if (!mongoose.isValidObjectId(managerId)) {
    throw createError("Invalid manager ID");
  }

  if (typeof isActive !== "boolean") {
    throw createError("isActive must be true or false");
  }

  const manager = await User.findOne({
    _id: managerId,
    organization: organizationId,
    role: "manager",
    isDeleted: { $ne: true },
  });

  if (!manager) {
    throw createError("Manager not found", 404);
  }

  // Invalidate existing tokens when status changes
  if (manager.isActive !== isActive) {
    manager.tokenVersion += 1;
  }

  manager.isActive = isActive;

  await manager.save();

  const managerData = manager.toObject();

  delete managerData.passwordHash;
  delete managerData.tokenVersion;

  return managerData;
};

export const deleteManagerService = async (
  managerId,
  organizationId
) => {
  if (!mongoose.isValidObjectId(managerId)) {
    throw createError("Invalid manager ID");
  }

  const manager = await User.findOne({
    _id: managerId,
    organization: organizationId,
    role: "manager",
    isDeleted: { $ne: true },
  });

  if (!manager) {
    throw createError("Manager not found", 404);
  }

  manager.isActive = false;
  manager.isDeleted = true;

  // Invalidate existing tokens
  manager.tokenVersion += 1;

  await manager.save();

  return {
    id: manager._id,
    name: manager.name,
    email: manager.email,
    isDeleted: manager.isDeleted,
  };
};



// department services



export const createDepartmentService = async (
  data,
  organizationId,
  adminId
) => {
  const { name, description } = data;

  if (!name || !name.trim()) {
    throw createError("Department name is required");
  }

  const normalizedName = name.trim().toLowerCase();

  const existingDepartment = await Department.findOne({
    organization: organizationId,
    normalizedName,
  });

  if (existingDepartment) {
    throw createError("Department already exists", 409);
  }

  const department = await Department.create({
    name: name.trim(),
    normalizedName,
    description: description?.trim() || "",
    organization: organizationId,
    createdBy: adminId,
  });

  return department;
};

export const getDepartmentsService = async (
  organizationId,
  { page = 1, limit = 10, search = "" } = {}
) => {
  page = Math.max(1, Number(page) || 1);
  limit = Math.min(100, Math.max(1, Number(limit) || 10));

  const query = {
    organization: organizationId,
    isDeleted: { $ne: true },
  };

  if (search.trim()) {
    query.name = {
      $regex: search.trim(),
      $options: "i",
    };
  }

  const [departments, total] = await Promise.all([
    Department.find(query)
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Department.countDocuments(query),
  ]);

  return {
    departments,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};





export const getDepartmentUsersService = async (
  departmentId,
  organizationId,
  { page = 1, limit = 10, role = "all", search = "" } = {}
) => {
  if (!mongoose.isValidObjectId(departmentId)) {
    throw createError("Invalid department ID");
  }

  page = Math.max(1, Number(page) || 1);
  limit = Math.min(100, Math.max(1, Number(limit) || 10));

  if (!["all", "employee", "manager"].includes(role)) {
    throw createError("Invalid role filter");
  }

  // Verify department belongs to this organization
  const department = await Department.findOne({
    _id: departmentId,
    organization: organizationId,
    isDeleted: { $ne: true },
  });

  if (!department) {
    throw createError("Department not found", 404);
  }

  const query = {
    organization: organizationId,
    department: department.name,
    role:
      role === "all"
        ? { $in: ["employee", "manager"] }
        : role,
    isDeleted: { $ne: true },
  };

  if (search.trim()) {
    query.$or = [
      { name: { $regex: search.trim(), $options: "i" } },
      { email: { $regex: search.trim(), $options: "i" } },
      { employeeCode: { $regex: search.trim(), $options: "i" } },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(query)
      .select("-passwordHash -tokenVersion")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    User.countDocuments(query),
  ]);

  return {
    department: {
      id: department._id,
      name: department.name,
    },
    users,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};


export const getDepartmentByIdService = async (
  departmentId,
  organizationId
) => {
  if (!mongoose.isValidObjectId(departmentId)) {
    throw createError("Invalid department ID");
  }

  const department = await Department.findOne({
    _id: departmentId,
    organization: organizationId,
    isDeleted: { $ne: true },
  }).populate("createdBy", "name email");

  if (!department) {
    throw createError("Department not found", 404);
  }

  return department;
};


export const updateDepartmentService = async (
  departmentId,
  organizationId,
  data
) => {
  if (!mongoose.isValidObjectId(departmentId)) {
    throw createError("Invalid department ID");
  }

  const department = await Department.findOne({
    _id: departmentId,
    organization: organizationId,
    isDeleted: { $ne: true },
  });

  if (!department) {
    throw createError("Department not found", 404);
  }

  const updates = {};

  // Update department name
  if (data.name !== undefined) {
    if (typeof data.name !== "string" || !data.name.trim()) {
      throw createError("Department name cannot be empty");
    }

    const newName = data.name.trim();
    const normalizedName = newName.toLowerCase();

    // Check duplicate department name
    const existingDepartment = await Department.findOne({
      organization: organizationId,
      normalizedName,
      _id: { $ne: departmentId },
    });

    if (existingDepartment) {
      throw createError("Department name already exists", 409);
    }

    updates.name = newName;
    updates.normalizedName = normalizedName;
  }

  // Update description
  if (data.description !== undefined) {
    if (typeof data.description !== "string") {
      throw createError("Description must be a string");
    }

    updates.description = data.description.trim();
  }

  if (Object.keys(updates).length === 0) {
    throw createError("No valid fields provided for update");
  }

  const oldName = department.name;

  Object.assign(department, updates);

  await department.save();

  // Keep existing Employee and Manager department strings in sync
  if (updates.name && oldName !== updates.name) {
    await User.updateMany(
      {
        organization: organizationId,
        department: oldName,
        role: { $in: ["employee", "manager"] },
        isDeleted: { $ne: true },
      },
      {
        $set: { department: updates.name },
      }
    );
  }

  return department;
};


export const updateDepartmentStatusService = async (
  departmentId,
  organizationId,
  isActive
) => {
  if (!mongoose.isValidObjectId(departmentId)) {
    throw createError("Invalid department ID");
  }

  if (typeof isActive !== "boolean") {
    throw createError("isActive must be true or false");
  }

  const department = await Department.findOne({
    _id: departmentId,
    organization: organizationId,
    isDeleted: { $ne: true },
  });

  if (!department) {
    throw createError("Department not found", 404);
  }

  department.isActive = isActive;

  await department.save();

  return department;
};


export const deleteDepartmentService = async (
  departmentId,
  organizationId
) => {
  if (!mongoose.isValidObjectId(departmentId)) {
    throw createError("Invalid department ID");
  }

  const department = await Department.findOne({
    _id: departmentId,
    organization: organizationId,
    isDeleted: { $ne: true },
  });

  if (!department) {
    throw createError("Department not found", 404);
  }

  // Check assigned employees and managers
  const assignedUsers = await User.countDocuments({
    organization: organizationId,
    department: department.name,
    role: { $in: ["employee", "manager"] },
    isDeleted: { $ne: true },
  });

  if (assignedUsers > 0) {
    throw createError(
      `Cannot delete department. ${assignedUsers} users are still assigned to it. Reassign them first.`,
      400
    );
  }

  department.isActive = false;
  department.isDeleted = true;

  await department.save();

  return {
    id: department._id,
    name: department.name,
    isActive: department.isActive,
    isDeleted: department.isDeleted,
  };
};
