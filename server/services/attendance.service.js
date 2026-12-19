
import mongoose from "mongoose";

import Attendance from "../models/attendance.model.js";
import CompanyPolicy from "../models/companyPolicy.model.js";

import { validateCoordinates } from "../utils/calculateDistance.js";
import { checkGeofenceService } from "./geofence.service.js";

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

  session.checkOutAt = checkoutTime;
  session.checkOutLocation = location;
  session.checkoutSource = source;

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
  workMode = "office",
  latitude,
  longitude,
  accuracy,
}) => {
  if (!employeeId || !organizationId) {
    throw createError("Employee and organization are required");
  }

  if (!["office", "wfh"].includes(workMode)) {
    throw createError("Invalid work mode");
  }

  const companyPolicy = await getCompanyPolicy(organizationId);

  let location = null;
  let geofenceResult = null;

  if (workMode === "office") {
    if (!officeId) {
      throw createError("Office is required for office attendance");
    }

    geofenceResult = await checkGeofenceService({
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

    location = geofenceResult.employeeLocation;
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

  attendance.sessions.push({
    workMode,
    office: workMode === "office" ? officeId : null,
    checkInAt: now,
    checkInLocation: location,
    breaks: [],
  });

  attendance.status = "present";
  attendance.outsideReadings = 0;
  attendance.outsideSince = null;

  if (workMode === "office") {
    attendance.lastLocation = location;
    attendance.lastLocationAt = now;
  } else {
    attendance.lastLocation = null;
    attendance.lastLocationAt = null;
  }

  await attendance.save();

  const session =
    attendance.sessions[attendance.sessions.length - 1];

  return {
    attendanceId: attendance._id,
    date: attendance.date,
    status: attendance.status,
    session,
    workMode,
    geofence: geofenceResult
      ? {
          isInside: geofenceResult.isInside,
          distance: geofenceResult.distance,
          radius: geofenceResult.radius,
        }
      : null,
    message: `${workMode.toUpperCase()} check-in successful`,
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

  // Old sessions without workMode are treated as Office
  const workMode = activeSession.workMode || "office";

  // WFH does not require location tracking
  if (workMode === "wfh") {
    throw createError(
      "Location tracking is not applicable for WFH sessions",
      400
    );
  }

  // Office geofence validation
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
    throw createError("No active attendance session found", 404);
  }

  // Backward compatibility for old sessions
  const workMode = activeSession.workMode || "office";

  let location = null;

  // GPS required only for Office
  if (workMode === "office") {
    location = validateCoordinates({
      latitude,
      longitude,
      accuracy,
    });

    const maxAccuracy =
      companyPolicy.geofencePolicy.maxGpsAccuracy;

    if (location.accuracy > maxAccuracy) {
      throw createError("GPS accuracy is too low. Try again.");
    }
  }

  const checkoutTime = new Date();

  const duration = closeAttendanceSession({
    attendance,
    session: activeSession,
    location,
    source: "manual",
    checkoutTime,
  });

  if (location) {
    attendance.lastLocation = location;
    attendance.lastLocationAt = checkoutTime;
  }

  await attendance.save();

  return {
    attendanceId: attendance._id,
    date: attendance.date,
    status: attendance.status,
    workMode,
    checkOutAt: activeSession.checkOutAt,
    totalWorkingSeconds: attendance.totalWorkingSeconds,
    totalBreakSeconds: attendance.totalBreakSeconds,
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
  const companyPolicy = await getCompanyPolicy(organizationId);

  const lunchPolicy = companyPolicy.lunchPolicy;

  if (!lunchPolicy?.enabled) {
    throw createError("Lunch / break is disabled by admin");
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
    throw createError("No active attendance session found", 404);
  }

  const workMode = activeSession.workMode || "office";

  let location = null;

  // GPS validation only for Office
  if (workMode === "office") {
    location = validateCoordinates({
      latitude,
      longitude,
      accuracy,
    });

    const maxAccuracy =
      companyPolicy.geofencePolicy.maxGpsAccuracy;

    if (location.accuracy > maxAccuracy) {
      throw createError("GPS accuracy is too low. Try again.");
    }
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

  if (location) {
    attendance.lastLocation = location;
    attendance.lastLocationAt = now;
  }

  await attendance.save();

  const newBreak =
    activeSession.breaks[activeSession.breaks.length - 1];

  return {
    attendanceId: attendance._id,
    breakId: newBreak._id,
    status: attendance.status,
    workMode,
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
  const companyPolicy = await getCompanyPolicy(organizationId);

  const lunchPolicy = companyPolicy.lunchPolicy;

  if (!lunchPolicy?.enabled) {
    throw createError("Lunch / break is disabled by admin");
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
    throw createError("No active attendance session found", 404);
  }

  const workMode = activeSession.workMode || "office";

  let location = null;

  // GPS validation only for Office
  if (workMode === "office") {
    location = validateCoordinates({
      latitude,
      longitude,
      accuracy,
    });

    const maxAccuracy =
      companyPolicy.geofencePolicy.maxGpsAccuracy;

    if (location.accuracy > maxAccuracy) {
      throw createError("GPS accuracy is too low. Try again.");
    }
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

  attendance.status = "present";

  if (location) {
    attendance.lastLocation = location;
    attendance.lastLocationAt = now;
  }

  await attendance.save();

  return {
    attendanceId: attendance._id,
    breakId: activeBreak._id,
    status: attendance.status,
    workMode,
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


// ==========================================
// COMMON HISTORY FILTERS
// ==========================================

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


// ==========================================
// PAGINATION
// ==========================================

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
      .populate(
        "employee",
        "name email employeeCode department designation"
      )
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
// 8. GET PENDING AUTO-CHECKOUT REVIEWS
// ==========================================

export const getPendingAutoCheckoutReviewsService = async ({
  organizationId,
  page,
  limit,
}) => {
  const pagination = getPagination({ page, limit });

  const query = {
    organization: organizationId,
    "sessions.autoCheckoutReview.status": "pending",
  };

  const [records, totalRecords] = await Promise.all([
    Attendance.find(query)
      .sort({ date: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .populate(
        "employee",
        "name email employeeCode department designation"
      )
      .populate("sessions.office", "name")
      .lean(),

    Attendance.countDocuments(query),
  ]);

  const pendingReviews = records.map((attendance) => ({
    ...attendance,
    sessions: attendance.sessions.filter(
      (session) =>
        session.autoCheckoutReview?.status === "pending"
    ),
  }));

  return {
    records: pendingReviews,
    pagination: {
      currentPage: pagination.page,
      limit: pagination.limit,
      totalRecords,
      totalPages: Math.ceil(
        totalRecords / pagination.limit
      ),
    },
  };
};


// ==========================================
// 9. APPROVE / REJECT AUTO CHECKOUT
// ==========================================

export const reviewAutoCheckoutService = async ({
  attendanceId,
  sessionId,
  organizationId,
  adminId,
  decision,
}) => {
  if (!mongoose.isValidObjectId(attendanceId)) {
    throw createError("Invalid attendance ID");
  }

  if (!mongoose.isValidObjectId(sessionId)) {
    throw createError("Invalid session ID");
  }

  if (!["approved", "rejected"].includes(decision)) {
    throw createError(
      "Decision must be approved or rejected"
    );
  }

  const attendance = await Attendance.findOne({
    _id: attendanceId,
    organization: organizationId,
    "sessions._id": sessionId,
  });

  if (!attendance) {
    throw createError(
      "Attendance or session not found",
      404
    );
  }

  const session = attendance.sessions.id(sessionId);

  if (!session) {
    throw createError(
      "Attendance session not found",
      404
    );
  }

  if (
    !["geofence", "auto"].includes(session.checkoutSource)
  ) {
    throw createError(
      "This session was not automatically checked out"
    );
  }

  if (
    session.autoCheckoutReview?.status !== "pending"
  ) {
    throw createError(
      "This checkout has already been reviewed"
    );
  }

  const now = new Date();

  session.autoCheckoutReview.status = decision;
  session.autoCheckoutReview.reviewedBy = adminId;
  session.autoCheckoutReview.reviewedAt = now;

  // Rejected checkout creates an exception
  if (decision === "rejected") {
    attendance.exceptions.push({
      type: "policy_violation",
      message:
        "Automatic checkout was rejected by admin. Attendance correction may be required.",
      createdAt: now,
      resolved: false,
    });
  }

  await attendance.save();

  return {
    attendanceId: attendance._id,
    sessionId: session._id,
    checkoutSource: session.checkoutSource,
    reviewStatus: session.autoCheckoutReview.status,
    reviewedAt: session.autoCheckoutReview.reviewedAt,
    message:
      decision === "approved"
        ? "Automatic checkout approved successfully"
        : "Automatic checkout rejected. Attendance correction may be required.",
  };
};


// ==========================================
// 10. GET UNRESOLVED ATTENDANCE EXCEPTIONS
// ==========================================

export const getUnresolvedExceptionsService = async ({
  organizationId,
  page,
  limit,
}) => {
  const pagination = getPagination({ page, limit });

  const query = {
    organization: organizationId,
    "exceptions.resolved": false,
  };

  const [records, totalRecords] = await Promise.all([
    Attendance.find(query)
      .sort({ date: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .populate(
        "employee",
        "name email employeeCode department designation"
      )
      .lean(),

    Attendance.countDocuments(query),
  ]);

  const unresolvedExceptions = records.map((attendance) => ({
    ...attendance,
    exceptions: attendance.exceptions.filter(
      (exception) => !exception.resolved
    ),
  }));

  return {
    records: unresolvedExceptions,
    pagination: {
      currentPage: pagination.page,
      limit: pagination.limit,
      totalRecords,
      totalPages: Math.ceil(
        totalRecords / pagination.limit
      ),
    },
  };
};


// ==========================================
// 11. RESOLVE ATTENDANCE EXCEPTION
// ==========================================

export const resolveAttendanceExceptionService = async ({
  attendanceId,
  exceptionId,
  organizationId,
}) => {
  if (!mongoose.isValidObjectId(attendanceId)) {
    throw createError("Invalid attendance ID");
  }

  if (!mongoose.isValidObjectId(exceptionId)) {
    throw createError("Invalid exception ID");
  }

  const attendance = await Attendance.findOne({
    _id: attendanceId,
    organization: organizationId,
  });

  if (!attendance) {
    throw createError(
      "Attendance record not found",
      404
    );
  }

  const exception = attendance.exceptions.id(exceptionId);

  if (!exception) {
    throw createError(
      "Attendance exception not found",
      404
    );
  }

  if (exception.resolved) {
    throw createError("Exception is already resolved");
  }

  exception.resolved = true;

  await attendance.save();

  return {
    attendanceId: attendance._id,
    exceptionId: exception._id,
    type: exception.type,
    resolved: exception.resolved,
    message: "Attendance exception resolved successfully",
  };
};


// ==========================================
// 12. ADMIN ATTENDANCE DASHBOARD
// ==========================================

export const getAdminAttendanceDashboardService = async ({
  organizationId,
  date,
}) => {
  const companyPolicy = await getCompanyPolicy(organizationId);

  const attendanceDate =
    date || getAttendanceDate(companyPolicy.timezone);

  // Validate date format
  if (!/^\d{4}-\d{2}-\d{2}$/.test(attendanceDate)) {
    throw createError(
      "Invalid date format. Use YYYY-MM-DD"
    );
  }

  const parsedDate = new Date(
    `${attendanceDate}T00:00:00.000Z`
  );

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== attendanceDate
  ) {
    throw createError("Invalid attendance date");
  }

  if (!mongoose.isValidObjectId(organizationId)) {
    throw createError("Invalid organization ID");
  }

  const result = await Attendance.aggregate([
    {
      $match: {
        organization: new mongoose.Types.ObjectId(
          organizationId
        ),
        date: attendanceDate,
      },
    },
    {
      $group: {
        _id: null,

        employeesWithAttendance: {
          $sum: 1,
        },

        present: {
          $sum: {
            $cond: [
              { $eq: ["$status", "present"] },
              1,
              0,
            ],
          },
        },

        onLunch: {
          $sum: {
            $cond: [
              { $eq: ["$status", "on_lunch"] },
              1,
              0,
            ],
          },
        },

        checkedOut: {
          $sum: {
            $cond: [
              { $eq: ["$status", "checked_out"] },
              1,
              0,
            ],
          },
        },

        pendingReviews: {
          $sum: {
            $size: {
              $filter: {
                input: { $ifNull: ["$sessions", []] },
                as: "session",
                cond: {
                  $eq: [
                    "$$session.autoCheckoutReview.status",
                    "pending",
                  ],
                },
              },
            },
          },
        },

        unresolvedExceptions: {
          $sum: {
            $size: {
              $filter: {
                input: { $ifNull: ["$exceptions", []] },
                as: "exception",
                cond: {
                  $eq: ["$$exception.resolved", false],
                },
              },
            },
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        employeesWithAttendance: 1,
        present: 1,
        onLunch: 1,
        checkedOut: 1,
        pendingReviews: 1,
        unresolvedExceptions: 1,
      },
    },
  ]);

  return {
    date: attendanceDate,

    summary: result[0] || {
      employeesWithAttendance: 0,
      present: 0,
      onLunch: 0,
      checkedOut: 0,
      pendingReviews: 0,
      unresolvedExceptions: 0,
    },
  };
};


// ==========================================
// HELPER: PARSE CORRECTION DATE
// ==========================================

const parseCorrectionDate = (value, fieldName) => {
  const parsed = new Date(value);

  if (!value || Number.isNaN(parsed.getTime())) {
    throw createError(`Invalid ${fieldName}`);
  }

  return parsed;
};


// ==========================================
// 13. ADMIN ATTENDANCE CORRECTION
// ==========================================

export const correctAttendanceService = async ({
  attendanceId,
  sessionId,
  organizationId,
  adminId,
  checkInAt,
  checkOutAt,
  reason,
}) => {
  if (!mongoose.isValidObjectId(attendanceId)) {
    throw createError("Invalid attendance ID");
  }

  if (!mongoose.isValidObjectId(sessionId)) {
    throw createError("Invalid session ID");
  }

  if (
    typeof reason !== "string" ||
    !reason.trim() ||
    reason.trim().length < 5 ||
    reason.trim().length > 500
  ) {
    throw createError(
      "Correction reason must be between 5 and 500 characters"
    );
  }

  if (
    checkInAt === undefined &&
    checkOutAt === undefined
  ) {
    throw createError(
      "Provide at least one field: checkInAt or checkOutAt"
    );
  }

  const attendance = await Attendance.findOne({
    _id: attendanceId,
    organization: organizationId,
  });

  if (!attendance) {
    throw createError(
      "Attendance record not found",
      404
    );
  }

  const session = attendance.sessions.id(sessionId);

  if (!session) {
    throw createError(
      "Attendance session not found",
      404
    );
  }

  const previousCheckInAt = session.checkInAt
    ? new Date(session.checkInAt)
    : null;

  const previousCheckOutAt = session.checkOutAt
    ? new Date(session.checkOutAt)
    : null;

  const updatedCheckInAt =
    checkInAt !== undefined
      ? parseCorrectionDate(checkInAt, "checkInAt")
      : previousCheckInAt;

  const updatedCheckOutAt =
    checkOutAt !== undefined
      ? parseCorrectionDate(checkOutAt, "checkOutAt")
      : previousCheckOutAt;

  // Check-in must be before check-out
  if (
    updatedCheckOutAt &&
    updatedCheckOutAt <= updatedCheckInAt
  ) {
    throw createError(
      "Check-out time must be later than check-in time"
    );
  }

  // Validate all breaks against corrected session times
  for (const item of session.breaks) {
    if (item.startedAt < updatedCheckInAt) {
      throw createError(
        "Break start cannot be earlier than check-in"
      );
    }

    if (
      updatedCheckOutAt &&
      item.startedAt > updatedCheckOutAt
    ) {
      throw createError(
        "Break cannot start after check-out"
      );
    }

    if (
      item.endedAt &&
      item.endedAt < item.startedAt
    ) {
      throw createError("Invalid break time range");
    }

    if (
      item.endedAt &&
      updatedCheckOutAt &&
      item.endedAt > updatedCheckOutAt
    ) {
      throw createError(
        "Break end cannot be later than check-out"
      );
    }
  }

  // Apply correction
  session.checkInAt = updatedCheckInAt;
  session.checkOutAt = updatedCheckOutAt;

  // Recalculate break durations
  for (const item of session.breaks) {
    if (item.endedAt) {
      item.durationSeconds = Math.max(
        0,
        Math.floor(
          (item.endedAt.getTime() -
            item.startedAt.getTime()) / 1000
        )
      );
    }
  }

  // Save correction audit
  attendance.correctionHistory.push({
    sessionId: session._id,
    previousCheckInAt,
    updatedCheckInAt,
    previousCheckOutAt,
    updatedCheckOutAt,
    reason: reason.trim(),
    correctedBy: adminId,
    correctedAt: new Date(),
  });

  // Recalculate attendance totals
  const calculationTime = new Date();

  attendance.totalWorkingSeconds = 0;
  attendance.totalBreakSeconds = 0;

  for (const item of attendance.sessions) {
    const duration = calculateSessionSeconds(
      item,
      calculationTime
    );

    attendance.totalWorkingSeconds +=
      duration.workingSeconds;

    attendance.totalBreakSeconds +=
      duration.breakSeconds;
  }

  // Update attendance status
  const activeSession = attendance.sessions.find(
    (item) => !item.checkOutAt
  );

  if (!activeSession) {
    attendance.status = "checked_out";
  } else {
    const activeBreak = activeSession.breaks.find(
      (item) => !item.endedAt
    );

    attendance.status = activeBreak
      ? "on_lunch"
      : "present";
  }

  await attendance.save();

  return {
    attendanceId: attendance._id,
    sessionId: session._id,
    checkInAt: session.checkInAt,
    checkOutAt: session.checkOutAt,
    totalWorkingSeconds: attendance.totalWorkingSeconds,
    totalBreakSeconds: attendance.totalBreakSeconds,
    correction: {
      reason: reason.trim(),
      correctedBy: adminId,
      correctedAt: new Date(),
    },
    message: "Attendance corrected successfully",
  };
};


// ==========================================
// 14. GET MY TODAY'S ATTENDANCE
// ==========================================

export const getMyTodayAttendanceService = async ({
  employeeId,
  organizationId,
}) => {
  const companyPolicy = await getCompanyPolicy(organizationId);

  const attendanceDate = getAttendanceDate(
    companyPolicy.timezone
  );

  const attendance = await Attendance.findOne({
    employee: employeeId,
    organization: organizationId,
    date: attendanceDate,
  })
    .populate("sessions.office", "name address")
    .lean();

  // Employee has not checked in today
  if (!attendance) {
    return {
      date: attendanceDate,
      status: "not_checked_in",
      checkedIn: false,
      checkedOut: false,
      activeSession: null,
      activeBreak: null,
      summary: {
        totalWorkingSeconds: 0,
        totalBreakSeconds: 0,
      },
      message: "No attendance recorded for today",
    };
  }

  const now = new Date();

  let totalWorkingSeconds = 0;
  let totalBreakSeconds = 0;

  for (const session of attendance.sessions) {
    const sessionEnd = session.checkOutAt
      ? new Date(session.checkOutAt)
      : now;

    const elapsedSeconds = Math.max(
      0,
      Math.floor(
        (sessionEnd.getTime() -
          new Date(session.checkInAt).getTime()) / 1000
      )
    );

    let sessionBreakSeconds = 0;

    for (const item of session.breaks || []) {
      const breakEnd = item.endedAt
        ? new Date(item.endedAt)
        : session.checkOutAt
          ? sessionEnd
          : now;

      const breakSeconds = Math.max(
        0,
        Math.floor(
          (breakEnd.getTime() -
            new Date(item.startedAt).getTime()) / 1000
        )
      );

      sessionBreakSeconds += breakSeconds;
    }

    totalBreakSeconds += sessionBreakSeconds;

    totalWorkingSeconds += Math.max(
      0,
      elapsedSeconds - sessionBreakSeconds
    );
  }

  const activeSession = attendance.sessions.find(
    (session) => !session.checkOutAt
  );

  const activeBreak = activeSession?.breaks?.find(
    (item) => !item.endedAt
  );

  return {
    attendanceId: attendance._id,
    date: attendance.date,
    status: attendance.status,

    checkedIn: attendance.sessions.length > 0,
    checkedOut: !activeSession,

    activeSession: activeSession
      ? {
          sessionId: activeSession._id,
          workMode: activeSession.workMode || "office",
          office: activeSession.office,
          checkInAt: activeSession.checkInAt,
        }
      : null,

    activeBreak: activeBreak
      ? {
          breakId: activeBreak._id,
          startedAt: activeBreak.startedAt,
        }
      : null,

    summary: {
      totalWorkingSeconds,
      totalBreakSeconds,
    },

    sessions: attendance.sessions,

    message: "Today's attendance fetched successfully",
  };
};
