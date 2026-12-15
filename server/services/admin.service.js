
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/user.model.js";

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
