
import Attendance from "../models/attendance.model.js";
import CompanyPolicy from "../models/companyPolicy.model.js";

import {
  validateCoordinates,
} from "../utils/calculateDistance.js";

import {
  checkGeofenceService,
} from "./geofence.service.js";

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Organization timezone ke according date
const getAttendanceDate = (timezone) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone || "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = {};

  for (const part of parts) {
    values[part.type] = part.value;
  }

  return `${values.year}-${values.month}-${values.day}`;
};

// Fetch organization policy
const getCompanyPolicy = async (organizationId) => {
  const companyPolicy = await CompanyPolicy.findOne({
    organization: organizationId,
  }).lean();

  if (!companyPolicy) {
    throw createError("Company policy not configured", 404);
  }

  return companyPolicy;
};

// Find today's attendance
const getTodayAttendance = async ({
  employeeId,
  organizationId,
  timezone,
}) => {
  const attendanceDate = getAttendanceDate(timezone);

  const attendance = await Attendance.findOne({
    employee: employeeId,
    organization: organizationId,
    date: attendanceDate,
  });

  return {
    attendance,
    attendanceDate,
  };
};

// Calculate session working and break duration
const calculateSessionSeconds = (session, checkoutTime) => {
  const endTime = session.checkOutAt || checkoutTime;

  const totalSeconds = Math.max(
    0,
    Math.floor(
      (endTime.getTime() - session.checkInAt.getTime()) / 1000
    )
  );

  const breakSeconds = session.breaks.reduce((total, item) => {
    if (!item.endedAt) return total;

    return (
      total +
      Math.max(
        0,
        Math.floor(
          (item.endedAt.getTime() - item.startedAt.getTime()) / 1000
        )
      )
    );
  }, 0);

  return {
    workingSeconds: Math.max(0, totalSeconds - breakSeconds),
    breakSeconds,
  };
};

// Common checkout function
const closeAttendanceSession = ({
  attendance,
  session,
  location,
  source,
  checkoutTime = new Date(),
  reviewRequired = false,
}) => {
  if (session.checkOutAt) {
    throw createError("Session is already checked out");
  }

  // Close unfinished lunch/break
  const activeBreak = session.breaks.find(
    (item) => !item.endedAt
  );

  if (activeBreak) {
    activeBreak.endedAt = checkoutTime;
    activeBreak.endLocation = location;

    activeBreak.durationSeconds = Math.max(
      0,
      Math.floor(
        (checkoutTime.getTime() -
          activeBreak.startedAt.getTime()) / 1000
      )
    );
  }

  // Save checkout information
  session.checkOutAt = checkoutTime;
  session.checkOutLocation = location;
  session.checkoutSource = source;

  // Auto-checkout review
  session.autoCheckoutReview = {
    status:
      source === "geofence" || source === "auto"
        ? reviewRequired
          ? "pending"
          : "not_required"
        : "not_required",

    reviewedBy: null,
    reviewedAt: null,
  };

  // Recalculate all session totals
  attendance.totalWorkingSeconds = 0;
  attendance.totalBreakSeconds = 0;

  for (const item of attendance.sessions) {
    const duration = calculateSessionSeconds(
      item,
      checkoutTime
    );

    attendance.totalWorkingSeconds += duration.workingSeconds;
    attendance.totalBreakSeconds += duration.breakSeconds;
  }

  attendance.status = "checked_out";
  attendance.outsideReadings = 0;
  attendance.outsideSince = null;

  return calculateSessionSeconds(session, checkoutTime);
};


// ==========================================
// 1. EMPLOYEE CHECK-IN
// ==========================================

export const checkInService = async ({
  employeeId,
  organizationId,
  officeId,
  latitude,
  longitude,
  accuracy,
}) => {
  if (!employeeId || !organizationId || !officeId) {
    throw createError(
      "Employee, organization and office are required"
    );
  }

  const companyPolicy = await getCompanyPolicy(organizationId);

  // Validate office geofence and employee GPS
  const geofenceResult = await checkGeofenceService({
    officeId,
    organizationId,
    latitude,
    longitude,
    accuracy,
  });

  if (!geofenceResult.isInside) {
    throw createError(
      "You are outside the office geofence. Check-in is not allowed."
    );
  }

  const { attendanceDate } = await getTodayAttendance({
    employeeId,
    organizationId,
    timezone: companyPolicy.timezone,
  });

  let attendance = await Attendance.findOne({
    employee: employeeId,
    organization: organizationId,
    date: attendanceDate,
  });

  if (!attendance) {
    attendance = new Attendance({
      employee: employeeId,
      organization: organizationId,
      date: attendanceDate,
      policySnapshot: companyPolicy,
    });
  }

  const activeSession = attendance.sessions.find(
    (session) => !session.checkOutAt
  );

  if (activeSession) {
    throw createError(
      "You already have an active attendance session"
    );
  }

  const now = new Date();

  const location = geofenceResult.employeeLocation;

  attendance.sessions.push({
    office: officeId,
    checkInAt: now,
    checkInLocation: location,
    breaks: [],
  });

  attendance.status = "present";
  attendance.outsideReadings = 0;
  attendance.outsideSince = null;
  attendance.lastLocation = location;
  attendance.lastLocationAt = now;

  await attendance.save();

  return {
    attendanceId: attendance._id,
    date: attendance.date,
    status: attendance.status,

    session:
      attendance.sessions[attendance.sessions.length - 1],

    geofence: {
      isInside: geofenceResult.isInside,
      distance: geofenceResult.distance,
      radius: geofenceResult.radius,
    },

    message: "Check-in successful",
  };
};


// ==========================================
// 2. EMPLOYEE LOCATION TRACKING
// ==========================================

export const trackEmployeeLocationService = async ({
  employeeId,
  organizationId,
  latitude,
  longitude,
  accuracy,
}) => {
  const companyPolicy = await getCompanyPolicy(organizationId);

  const { attendance } = await getTodayAttendance({
    employeeId,
    organizationId,
    timezone: companyPolicy.timezone,
  });

  if (!attendance) {
    throw createError("Today's attendance not found", 404);
  }

  const activeSession = attendance.sessions.find(
    (session) => !session.checkOutAt
  );

  if (!activeSession) {
    throw createError(
      "No active attendance session found",
      404
    );
  }

  const geofenceResult = await checkGeofenceService({
    officeId: activeSession.office,
    organizationId,
    latitude,
    longitude,
    accuracy,
  });

  const location = geofenceResult.employeeLocation;
  const now = new Date();

  attendance.lastLocation = location;
  attendance.lastLocationAt = now;

  // Do not count outside readings during lunch
  const activeBreak = activeSession.breaks.find(
    (item) => !item.endedAt
  );

  if (activeBreak) {
    attendance.outsideReadings = 0;
    attendance.outsideSince = null;

    await attendance.save();

    return {
      status: "on_lunch",
      isInside: geofenceResult.isInside,
      distance: geofenceResult.distance,
      exitConfirmed: false,
      message: "Employee is currently on a break",
    };
  }

  // Employee is inside office
  if (geofenceResult.isInside) {
    attendance.outsideReadings = 0;
    attendance.outsideSince = null;

    await attendance.save();

    return {
      status: "present",
      isInside: true,
      distance: geofenceResult.distance,
      radius: geofenceResult.radius,
      outsideReadings: 0,
      exitConfirmed: false,
      message: "Employee is inside office geofence",
    };
  }

  // Employee is outside office
  if (!attendance.outsideSince) {
    attendance.outsideSince = now;
  }

  attendance.outsideReadings += 1;

  const elapsedSeconds = Math.floor(
    (now.getTime() - attendance.outsideSince.getTime()) / 1000
  );

  const exitPolicy = companyPolicy.geofencePolicy;

  const exitConfirmed =
    attendance.outsideReadings >=
      exitPolicy.exitConfirmationCount &&
    elapsedSeconds >=
      exitPolicy.exitConfirmationSeconds;

  // Automatic checkout configuration
  if (
    exitConfirmed &&
    companyPolicy.autoCheckout?.enabled
  ) {
    const reviewRequired =
      companyPolicy.autoCheckout.requireAdminReview;

    const duration = closeAttendanceSession({
      attendance,
      session: activeSession,
      location,
      source: "geofence",
      checkoutTime: now,
      reviewRequired,
    });

    await attendance.save();

    return {
      status: "checked_out",
      exitConfirmed: true,

      reviewStatus: reviewRequired
        ? "pending"
        : "not_required",

      checkOutAt: activeSession.checkOutAt,

      totalWorkingSeconds:
        attendance.totalWorkingSeconds,

      totalBreakSeconds:
        attendance.totalBreakSeconds,

      sessionDuration: duration,

      message: reviewRequired
        ? "Automatic checkout completed. Awaiting admin review."
        : "Automatic checkout completed successfully.",
    };
  }

  await attendance.save();

  return {
    status: "outside",
    isInside: false,
    distance: geofenceResult.distance,
    radius: geofenceResult.radius,
    outsideReadings: attendance.outsideReadings,
    elapsedSeconds,
    exitConfirmed,

    message: exitConfirmed
      ? "Exit confirmed but automatic checkout is disabled."
      : "Waiting for exit confirmation",
  };
};


// ==========================================
// 3. MANUAL CHECK-OUT
// ==========================================

export const checkOutService = async ({
  employeeId,
  organizationId,
  latitude,
  longitude,
  accuracy,
}) => {
  const location = validateCoordinates({
    latitude,
    longitude,
    accuracy,
  });

  const companyPolicy = await getCompanyPolicy(organizationId);

  const maxAccuracy =
    companyPolicy.geofencePolicy.maxGpsAccuracy;

  if (location.accuracy > maxAccuracy) {
    throw createError(
      "GPS accuracy is too low. Try again."
    );
  }

  const { attendance } = await getTodayAttendance({
    employeeId,
    organizationId,
    timezone: companyPolicy.timezone,
  });

  if (!attendance) {
    throw createError("Today's attendance not found", 404);
  }

  const activeSession = attendance.sessions.find(
    (session) => !session.checkOutAt
  );

  if (!activeSession) {
    throw createError(
      "No active attendance session found",
      404
    );
  }

  const checkoutTime = new Date();

  const duration = closeAttendanceSession({
    attendance,
    session: activeSession,
    location,
    source: "manual",
    checkoutTime,
  });

  attendance.lastLocation = location;
  attendance.lastLocationAt = checkoutTime;

  await attendance.save();

  return {
    attendanceId: attendance._id,
    date: attendance.date,
    status: attendance.status,
    checkOutAt: activeSession.checkOutAt,

    totalWorkingSeconds:
      attendance.totalWorkingSeconds,

    totalBreakSeconds:
      attendance.totalBreakSeconds,

    sessionDuration: duration,

    message: "Checkout successful",
  };
};



// ==========================================
// 4. START LUNCH / BREAK
// ==========================================

export const startLunchService = async ({
  employeeId,
  organizationId,
  latitude,
  longitude,
  accuracy,
}) => {
  // Validate employee location
  const location = validateCoordinates({
    latitude,
    longitude,
    accuracy,
  });

  const companyPolicy = await getCompanyPolicy(organizationId);

  const lunchPolicy = companyPolicy.lunchPolicy;

  if (!lunchPolicy?.enabled) {
    throw createError("Lunch / break is disabled by admin");
  }

  // GPS accuracy validation
  const maxAccuracy =
    companyPolicy.geofencePolicy.maxGpsAccuracy;

  if (location.accuracy > maxAccuracy) {
    throw createError("GPS accuracy is too low. Try again.");
  }

  const { attendance } = await getTodayAttendance({
    employeeId,
    organizationId,
    timezone: companyPolicy.timezone,
  });

  if (!attendance) {
    throw createError("Today's attendance not found", 404);
  }

  // Find active attendance session
  const activeSession = attendance.sessions.find(
    (session) => !session.checkOutAt
  );

  if (!activeSession) {
    throw createError("No active attendance session found", 404);
  }

  // Check if another break is active
  const activeBreak = activeSession.breaks.find(
    (item) => !item.endedAt
  );

  if (activeBreak) {
    throw createError("You already have an active break");
  }

  // Check multiple breaks policy
  const totalBreaks = attendance.sessions.reduce(
    (total, session) => total + session.breaks.length,
    0
  );

  if (!lunchPolicy.allowMultipleBreaks && totalBreaks > 0) {
    throw createError("Multiple breaks are not allowed");
  }

  const now = new Date();

  activeSession.breaks.push({
    startedAt: now,
    startLocation: location,
    endedAt: null,
    endLocation: null,
    durationSeconds: 0,
  });

  attendance.status = "on_lunch";

  attendance.lastLocation = location;
  attendance.lastLocationAt = now;

  await attendance.save();

  const newBreak =
    activeSession.breaks[activeSession.breaks.length - 1];

  return {
    attendanceId: attendance._id,
    breakId: newBreak._id,
    status: attendance.status,
    startedAt: newBreak.startedAt,
    message: "Lunch / break started successfully",
  };
};


// ==========================================
// 5. END LUNCH / BREAK
// ==========================================

export const endLunchService = async ({
  employeeId,
  organizationId,
  latitude,
  longitude,
  accuracy,
}) => {
  // Validate employee location
  const location = validateCoordinates({
    latitude,
    longitude,
    accuracy,
  });

  const companyPolicy = await getCompanyPolicy(organizationId);

  const lunchPolicy = companyPolicy.lunchPolicy;

  if (!lunchPolicy?.enabled) {
    throw createError("Lunch / break is disabled by admin");
  }

  // GPS accuracy validation
  const maxAccuracy =
    companyPolicy.geofencePolicy.maxGpsAccuracy;

  if (location.accuracy > maxAccuracy) {
    throw createError("GPS accuracy is too low. Try again.");
  }

  const { attendance } = await getTodayAttendance({
    employeeId,
    organizationId,
    timezone: companyPolicy.timezone,
  });

  if (!attendance) {
    throw createError("Today's attendance not found", 404);
  }

  // Find active attendance session
  const activeSession = attendance.sessions.find(
    (session) => !session.checkOutAt
  );

  if (!activeSession) {
    throw createError("No active attendance session found", 404);
  }

  // Find active break
  const activeBreak = activeSession.breaks.find(
    (item) => !item.endedAt
  );

  if (!activeBreak) {
    throw createError("No active lunch / break found");
  }

  const now = new Date();

  const durationSeconds = Math.max(
    0,
    Math.floor(
      (now.getTime() - activeBreak.startedAt.getTime()) / 1000
    )
  );

  const durationMinutes = Math.ceil(durationSeconds / 60);

  // Close break
  activeBreak.endedAt = now;
  activeBreak.endLocation = location;
  activeBreak.durationSeconds = durationSeconds;

  // Check maximum lunch duration
  const maxDurationMinutes =
    lunchPolicy.maxDurationMinutes;

  let overdue = false;

  if (
    Number.isFinite(maxDurationMinutes) &&
    maxDurationMinutes > 0 &&
    durationMinutes > maxDurationMinutes
  ) {
    overdue = true;

    attendance.exceptions.push({
      type: "lunch_overdue",
      message: `Break exceeded the maximum allowed duration of ${maxDurationMinutes} minutes.`,
      createdAt: now,
      resolved: false,
    });
  }

  // Update attendance status
  attendance.status = "present";

  attendance.lastLocation = location;
  attendance.lastLocationAt = now;

  await attendance.save();

  return {
    attendanceId: attendance._id,
    breakId: activeBreak._id,
    status: attendance.status,
    startedAt: activeBreak.startedAt,
    endedAt: activeBreak.endedAt,
    durationSeconds,
    durationMinutes,
    overdue,
    message: overdue
      ? "Break ended. Maximum lunch duration exceeded."
      : "Lunch / break ended successfully",
  };
};





const getHistoryFilters = ({ fromDate, toDate, status }) => {
  const filter = {};

  if (fromDate) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fromDate)) {
      throw createError("Invalid fromDate format. Use YYYY-MM-DD");
    }

    filter.date = { ...filter.date, $gte: fromDate };
  }

  if (toDate) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(toDate)) {
      throw createError("Invalid toDate format. Use YYYY-MM-DD");
    }

    filter.date = { ...filter.date, $lte: toDate };
  }

  if (fromDate && toDate && fromDate > toDate) {
    throw createError("fromDate cannot be greater than toDate");
  }

  if (status) {
    const allowedStatuses = [
      "present",
      "on_lunch",
      "checked_out",
    ];

    if (!allowedStatuses.includes(status)) {
      throw createError("Invalid attendance status");
    }

    filter.status = status;
  }

  return filter;
};

const getPagination = ({ page = 1, limit = 10 }) => {
  const currentPage = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

  return {
    page: currentPage,
    limit: pageSize,
    skip: (currentPage - 1) * pageSize,
  };
};


// ==========================================
// 6. EMPLOYEE / MANAGER OWN ATTENDANCE HISTORY
// ==========================================

export const getMyAttendanceHistoryService = async ({
  employeeId,
  organizationId,
  fromDate,
  toDate,
  status,
  page,
  limit,
}) => {
  const filters = getHistoryFilters({
    fromDate,
    toDate,
    status,
  });

  const pagination = getPagination({ page, limit });

  const query = {
    employee: employeeId,
    organization: organizationId,
    ...filters,
  };

  const [records, totalRecords] = await Promise.all([
    Attendance.find(query)
      .sort({ date: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .populate("sessions.office", "name")
      .lean(),

    Attendance.countDocuments(query),
  ]);

  return {
    records,
    pagination: {
      currentPage: pagination.page,
      limit: pagination.limit,
      totalRecords,
      totalPages: Math.ceil(totalRecords / pagination.limit),
    },
  };
};


// ==========================================
// 7. ADMIN ORGANIZATION ATTENDANCE HISTORY
// ==========================================

export const getOrganizationAttendanceHistoryService = async ({
  organizationId,
  fromDate,
  toDate,
  status,
  page,
  limit,
}) => {
  const filters = getHistoryFilters({
    fromDate,
    toDate,
    status,
  });

  const pagination = getPagination({ page, limit });

  const query = {
    organization: organizationId,
    ...filters,
  };

  const [records, totalRecords] = await Promise.all([
    Attendance.find(query)
      .sort({ date: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .populate("employee", "name email employeeCode department designation")
      .populate("sessions.office", "name")
      .lean(),

    Attendance.countDocuments(query),
  ]);

  return {
    records,
    pagination: {
      currentPage: pagination.page,
      limit: pagination.limit,
      totalRecords,
      totalPages: Math.ceil(totalRecords / pagination.limit),
    },
  };
};
