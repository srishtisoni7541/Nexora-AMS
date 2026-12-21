
import mongoose from "mongoose";

import Office from "../models/office.model.js";
import CompanyPolicy from "../models/companyPolicy.model.js";
import User from "../models/user.model.js";

import { validateGeofence } from "../utils/calculateDistance.js";

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

export const checkGeofenceService = async ({
  employeeId,
  officeId,
  organizationId,
  latitude,
  longitude,
  accuracy,
}) => {
  // Validate IDs
  if (
    !mongoose.isValidObjectId(employeeId) ||
    !mongoose.isValidObjectId(officeId) ||
    !mongoose.isValidObjectId(organizationId)
  ) {
    throw createError("Invalid employee, office or organization ID");
  }

  // Fetch employee
  const employee = await User.findOne({
    _id: employeeId,
    organization: organizationId,
    isActive: true,
  }).select("assignedOffice");

  if (!employee) {
    throw createError("Active employee not found", 404);
  }

  // Verify assigned office
  if (
    !employee.assignedOffice ||
    employee.assignedOffice.toString() !== officeId.toString()
  ) {
    throw createError(
      "You are not assigned to this office",
      403
    );
  }

  // Fetch active office belonging to organization
  const office = await Office.findOne({
    _id: officeId,
    organization: organizationId,
    isActive: true,
    isDeleted: { $ne: true },
  }).lean();

  if (!office) {
    throw createError("Active office not found", 404);
  }

  // Fetch company policy
  const companyPolicy = await CompanyPolicy.findOne({
    organization: organizationId,
  }).lean();

  if (!companyPolicy) {
    throw createError("Company policy not configured", 404);
  }

  // Validate geofence
  const result = validateGeofence({
    employeeLatitude: latitude,
    employeeLongitude: longitude,
    accuracy,
    office,
    companyPolicy,
  });

  return {
    officeId: office._id,
    officeName: office.name,
    ...result,
    message: result.isInside
      ? "Employee is inside office geofence"
      : "Employee is outside office geofence",
  };
};
