import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/user.model.js";
import Department from "../models/department.model.js";
import Office from "../models/office.model.js";
import CompanyPolicy from "../models/companyPolicy.model.js";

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
    assignedOffice,
    role,
  } = data;

  if (!name || !email || !password) {
    throw createError("Name, email and password are required");
  }

  if (password.length < 8) {
    throw createError("Password must be at least 8 characters");
  }

  // Validate assigned office
  if (assignedOffice) {
    if (!mongoose.isValidObjectId(assignedOffice)) {
      throw createError("Invalid assigned office ID");
    }

    const office = await Office.findOne({
      _id: assignedOffice,
      organization: organizationId,
      isActive: true,
    });

    if (!office) {
      throw createError("Office not found or inactive", 404);
    }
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
    assignedOffice: assignedOffice || null,
    role,
    organization: organizationId,
  });

  await employee.populate("assignedOffice", "name address");

  const employeeData = employee.toObject();

  delete employeeData.passwordHash;
  delete employeeData.tokenVersion;

  return employeeData;
};

// GET ALL EMPLOYEES
export const getEmployeesService = async (
  organizationId,
  { page = 1, limit = 10, search = "", department = "", isActive },
) => {
  page = Math.max(Number(page) || 1, 1);
  limit = Math.min(Math.max(Number(limit) || 10, 1), 100);

  const query = {
    organization: organizationId,
    role: "employee",
  };

  // STATUS FILTER
  if (isActive === "true") {
    // Only active and non-deleted employees
    query.isActive = true;
    query.isDeleted = { $ne: true };
  } else if (isActive === "false") {
    // Inactive employees, including archived employees
    query.isActive = false;
  } else {
    // All non-deleted employees
    query.isDeleted = { $ne: true };
  }

  // SEARCH FILTER
  if (search.trim()) {
    query.$or = [
      { name: { $regex: search.trim(), $options: "i" } },
      { email: { $regex: search.trim(), $options: "i" } },
      {
        employeeCode: {
          $regex: search.trim(),
          $options: "i",
        },
      },
    ];
  }

  // DEPARTMENT FILTER
  if (department.trim()) {
    query.department = department.trim();
  }

  const [employees, total] = await Promise.all([
    User.find(query)
      .select("-passwordHash -tokenVersion")
      .populate("assignedOffice", "name address")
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
export const getEmployeeByIdService = async (employeeId, organizationId) => {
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
  data,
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

  // ROLE VALIDATION
  if (
    updates.role !== undefined &&
    !["employee", "manager"].includes(updates.role)
  ) {
    throw createError("Only employee and manager roles are allowed");
  }

  // NAME VALIDATION
  if (updates.name !== undefined) {
    if (typeof updates.name !== "string" || !updates.name.trim()) {
      throw createError("Name cannot be empty");
    }

    updates.name = updates.name.trim();
  }

  // EMPLOYEE CODE VALIDATION
  if (updates.employeeCode !== undefined) {
    updates.employeeCode = updates.employeeCode.trim();
  }

  // ASSIGNED OFFICE VALIDATION
  if (data.assignedOffice !== undefined) {
    if (!data.assignedOffice) {
      throw createError("Please select an assigned office");
    }

    if (!mongoose.isValidObjectId(data.assignedOffice)) {
      throw createError("Invalid office ID");
    }

    const office = await Office.findOne({
      _id: data.assignedOffice,
      organization: organizationId,
      isActive: true,
    });

    if (!office) {
      throw createError(
        "Office not found or inactive in this organization",
        404,
      );
    }

    updates.assignedOffice = office._id;
  }

  if (Object.keys(updates).length === 0) {
    throw createError("No valid fields provided for update");
  }

  // FIND EMPLOYEE AND UPDATE ROLE
  const employee = await User.findOne({
    _id: employeeId,
    organization: organizationId,
    role: "employee",
    isDeleted: false,
  });

  if (!employee) {
    throw createError("Employee not found", 404);
  }

  // Invalidate old token if role changes
  if (updates.role && updates.role !== employee.role) {
    employee.tokenVersion = (employee.tokenVersion || 0) + 1;
  }

  Object.assign(employee, updates);

  await employee.save();

  await employee.populate("assignedOffice", "name address");

  const employeeData = employee.toObject();

  delete employeeData.passwordHash;
  delete employeeData.tokenVersion;

  return employeeData;
};

// UPDATE EMPLOYEE STATUS
export const updateEmployeeStatusService = async (
  employeeId,
  organizationId,
  isActive,
) => {
  if (!mongoose.isValidObjectId(employeeId)) {
    throw createError("Invalid employee ID");
  }

  if (typeof isActive !== "boolean") {
    throw createError("isActive must be true or false");
  }

  const employee = await User.findOne({
    _id: employeeId,
    organization: organizationId,
    role: "employee",
  });

  if (!employee) {
    throw createError("Employee not found", 404);
  }

  if (employee.isActive !== isActive || (isActive && employee.isDeleted)) {
    employee.tokenVersion = (employee.tokenVersion || 0) + 1;
  }

  employee.isActive = isActive;

  if (isActive) {
    employee.isDeleted = false;
  }

  await employee.save();

  const employeeData = employee.toObject();

  delete employeeData.passwordHash;
  delete employeeData.tokenVersion;

  return employeeData;
};

// SOFT DELETE EMPLOYEE
export const deleteEmployeeService = async (employeeId, organizationId) => {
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
    { new: true },
  ).select("-passwordHash -tokenVersion");

  if (!employee) {
    throw createError("Employee not found", 404);
  }

  return employee;
};

export const getManagersService = async (
  organizationId,
  { page = 1, limit = 10, search = "" } = {},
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

export const getManagerByIdService = async (managerId, organizationId) => {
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

// UPDATE MANAGER
export const updateManagerService = async (
  managerId,
  organizationId,
  data
) => {
  if (!mongoose.isValidObjectId(managerId)) {
    throw createError("Invalid user ID");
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

  // Only allowed fields
  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      updates[field] = data[field];
    }
  }

  // ROLE VALIDATION
  if (
    updates.role !== undefined &&
    !["employee", "manager"].includes(updates.role)
  ) {
    throw createError("Only employee and manager roles are allowed");
  }

  // NAME VALIDATION
  if (updates.name !== undefined) {
    if (typeof updates.name !== "string" || !updates.name.trim()) {
      throw createError("Name cannot be empty");
    }

    updates.name = updates.name.trim();
  }

  // EMPLOYEE CODE VALIDATION
  if (updates.employeeCode !== undefined) {
    updates.employeeCode = updates.employeeCode.trim();
  }

  // FIND CURRENT MANAGER
  const manager = await User.findOne({
    _id: managerId,
    organization: organizationId,
    role: "manager",
    isDeleted: { $ne: true },
  });

  if (!manager) {
    throw createError("Manager not found", 404);
  }

  // ROLE CHANGE TOKEN INVALIDATION
  if (updates.role && updates.role !== manager.role) {
    manager.tokenVersion = (manager.tokenVersion || 0) + 1;
  }

  // APPLY UPDATES
  Object.assign(manager, updates);

  await manager.save();

  const managerData = manager.toObject();

  delete managerData.passwordHash;
  delete managerData.tokenVersion;

  return managerData;
};

export const updateManagerStatusService = async (
  managerId,
  organizationId,
  isActive,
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

export const deleteManagerService = async (managerId, organizationId) => {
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
  adminId,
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
  { page = 1, limit = 10, search = "" } = {},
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
  { page = 1, limit = 10, role = "all", search = "" } = {},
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
    role: role === "all" ? { $in: ["employee", "manager"] } : role,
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
  organizationId,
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
  data,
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
      },
    );
  }

  return department;
};

export const updateDepartmentStatusService = async (
  departmentId,
  organizationId,
  isActive,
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

export const deleteDepartmentService = async (departmentId, organizationId) => {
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
      400,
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

export const createOfficeService = async (data, organizationId, adminId) => {
  const { name, address, latitude, longitude, radius = 100 } = data;

  if (!name?.trim()) {
    throw createError("Office name is required");
  }

  if (latitude === undefined || longitude === undefined) {
    throw createError("Latitude and longitude are required");
  }

  const lat = Number(latitude);
  const lng = Number(longitude);
  const officeRadius = Number(radius);

  if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
    throw createError("Invalid latitude");
  }

  if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
    throw createError("Invalid longitude");
  }

  if (
    !Number.isFinite(officeRadius) ||
    officeRadius < 10 ||
    officeRadius > 1000
  ) {
    throw createError("Radius must be between 10 and 1000 meters");
  }

  const existingOffice = await Office.findOne({
    organization: organizationId,
    name: name.trim(),
  });

  if (existingOffice) {
    throw createError("Office already exists", 409);
  }

  const office = await Office.create({
    name: name.trim(),
    address: address?.trim() || "",
    organization: organizationId,

    location: {
      latitude: lat,
      longitude: lng,
    },

    radius: officeRadius,
  });

  return office;
};

export const getOfficesService = async (
  organizationId,
  { page = 1, limit = 10, search = "" } = {},
) => {
  page = Math.max(1, Number(page) || 1);
  limit = Math.min(100, Math.max(1, Number(limit) || 10));

  const query = {
    organization: organizationId,
  };

  if (search.trim()) {
    query.$or = [
      { name: { $regex: search.trim(), $options: "i" } },
      { address: { $regex: search.trim(), $options: "i" } },
    ];
  }

  const [offices, total] = await Promise.all([
    Office.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Office.countDocuments(query),
  ]);

  return {
    offices,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const updateOfficeService = async (officeId, organizationId, data) => {
  if (!mongoose.isValidObjectId(officeId)) {
    throw createError("Invalid office ID");
  }

  const office = await Office.findOne({
    _id: officeId,
    organization: organizationId,
  });

  if (!office) {
    throw createError("Office not found", 404);
  }

  const { name, address, latitude, longitude, radius } = data;

  if (name !== undefined) {
    if (typeof name !== "string" || !name.trim()) {
      throw createError("Office name cannot be empty");
    }

    office.name = name.trim();
  }

  if (address !== undefined) {
    if (typeof address !== "string") {
      throw createError("Address must be a string");
    }

    office.address = address.trim();
  }

  if (latitude !== undefined) {
    const lat = Number(latitude);

    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      throw createError("Invalid latitude");
    }

    office.location.latitude = lat;
  }

  if (longitude !== undefined) {
    const lng = Number(longitude);

    if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
      throw createError("Invalid longitude");
    }

    office.location.longitude = lng;
  }

  if (radius !== undefined) {
    const officeRadius = Number(radius);

    if (
      !Number.isFinite(officeRadius) ||
      officeRadius < 10 ||
      officeRadius > 1000
    ) {
      throw createError("Radius must be between 10 and 1000 meters");
    }

    office.radius = officeRadius;
  }

  await office.save();

  return office;
};

export const updateOfficeStatusService = async (
  officeId,
  organizationId,
  isActive,
) => {
  if (!mongoose.isValidObjectId(officeId)) {
    throw createError("Invalid office ID");
  }

  if (typeof isActive !== "boolean") {
    throw createError("isActive must be true or false");
  }

  const office = await Office.findOne({
    _id: officeId,
    organization: organizationId,
  });

  if (!office) {
    throw createError("Office not found", 404);
  }

  office.isActive = isActive;

  await office.save();

  return office;
};

export const deleteOfficeService = async (officeId, organizationId) => {
  if (!mongoose.isValidObjectId(officeId)) {
    throw createError("Invalid office ID");
  }

  const office = await Office.findOne({
    _id: officeId,
    organization: organizationId,
    isDeleted: { $ne: true },
  });

  if (!office) {
    throw createError("Office not found", 404);
  }

  office.isActive = false;
  office.isDeleted = true;

  await office.save();

  return {
    id: office._id,
    name: office.name,
    isActive: office.isActive,
    isDeleted: office.isDeleted,
  };
};

// company policy

export const createCompanyPolicyService = async (
  data,
  organizationId,
  adminId,
) => {
  // Check existing policy
  const existingPolicy = await CompanyPolicy.findOne({
    organization: organizationId,
  });

  if (existingPolicy) {
    throw createError("Company policy already exists", 409);
  }

  const policy = await CompanyPolicy.create({
    organization: organizationId,

    timezone: data.timezone,

    officeTiming: data.officeTiming,

    latePolicy: data.latePolicy,

    lunchPolicy: data.lunchPolicy,

    geofencePolicy: data.geofencePolicy,

    autoCheckout: data.autoCheckout,

    overtimePolicy: data.overtimePolicy,

    halfDayPolicy: data.halfDayPolicy,

    updatedBy: adminId,
  });

  return policy;
};

export const getCompanyPolicyService = async (organizationId) => {
  const policy = await CompanyPolicy.findOne({
    organization: organizationId,
  }).populate("updatedBy", "name email");

  if (!policy) {
    throw createError("Company policy not found", 404);
  }

  return policy;
};

export const updateCompanyPolicyService = async (
  organizationId,
  adminId,
  data,
) => {
  const policy = await CompanyPolicy.findOne({
    organization: organizationId,
  });

  if (!policy) {
    throw createError("Company policy not found", 404);
  }

  const allowedFields = {
    officeTiming: [
      "startTime",
      "endTime",
      "workingDays",
      "requiredWorkingMinutes",
    ],

    latePolicy: ["enabled", "gracePeriodMinutes"],

    lunchPolicy: [
      "enabled",
      "mode",
      "maxDurationMinutes",
      "allowMultipleBreaks",
      "requireManualStart",
      "requireManualEnd",
    ],

    geofencePolicy: [
      "enabled",
      "defaultRadius",
      "maxGpsAccuracy",
      "exitConfirmationCount",
      "exitConfirmationSeconds",
    ],

    autoCheckout: ["enabled", "requireAdminReview"],

    overtimePolicy: ["enabled", "minimumOvertimeMinutes"],

    halfDayPolicy: ["enabled", "minimumWorkingMinutes"],
  };

  // Update timezone
  if (data.timezone !== undefined) {
    if (typeof data.timezone !== "string" || !data.timezone.trim()) {
      throw createError("Invalid timezone");
    }

    policy.timezone = data.timezone.trim();
  }

  // Update nested policy sections
  for (const section of Object.keys(allowedFields)) {
    if (data[section] === undefined) continue;

    if (
      !data[section] ||
      typeof data[section] !== "object" ||
      Array.isArray(data[section])
    ) {
      throw createError(`Invalid ${section} configuration`);
    }

    for (const field of allowedFields[section]) {
      if (data[section][field] !== undefined) {
        policy.set(`${section}.${field}`, data[section][field]);
      }
    }
  }

  policy.updatedBy = adminId;

  await policy.save();

  return policy;
};
