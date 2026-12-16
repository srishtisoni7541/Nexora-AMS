
import mongoose from "mongoose";
import Office from "../models/office.model.js";
import CompanyPolicy from "../models/companyPolicy.model.js";
import { validateGeofence } from "../utils/calculateDistance.js";



const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

export const checkGeofenceService = async ({
  officeId,
  organizationId,
  latitude,
  longitude,
  accuracy,
}) => {
  if (
    !mongoose.isValidObjectId(officeId) ||
    !mongoose.isValidObjectId(organizationId)
  ) {
    throw createError("Invalid office or organization ID");
  }

  const office = await Office.findOne({
    _id: officeId,
    organization: organizationId,
    isActive: true,
    isDeleted: { $ne: true },
  }).lean();

  if (!office) {
    throw createError("Active office not found", 404);
  }

  const companyPolicy = await CompanyPolicy.findOne({
    organization: organizationId,
  }).lean();

  if (!companyPolicy) {
    throw createError("Company policy not configured", 404);
  }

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
