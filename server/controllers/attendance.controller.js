import { checkInService, checkOutService, correctAttendanceService, endLunchService, getAdminAttendanceDashboardService, getMyAttendanceHistoryService, getMyTodayAttendanceService, getOrganizationAttendanceHistoryService, getPendingAutoCheckoutReviewsService, getUnresolvedExceptionsService, resolveAttendanceExceptionService, reviewAutoCheckoutService, startLunchService, trackEmployeeLocationService } from "../services/attendance.service.js";



export const checkInController = async (req, res) => {
  try {
    const {
      officeId,
      workMode = "office",
      latitude,
      longitude,
      accuracy,
    } = req.body;

    const result = await checkInService({
      employeeId: req.user._id,
      organizationId: req.user.organization,
      officeId,
      workMode,
      latitude,
      longitude,
      accuracy,
    });

    return res.status(201).json({
      success: true,
      message: "Attendance check-in successful",
      data: result,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Check-in failed",
    });
  }
};






export const trackLocationController = async (req, res) => {
  try {
    const { latitude, longitude, accuracy } = req.body;

    const result = await trackEmployeeLocationService({
      employeeId: req.user._id,
      organizationId: req.user.organization,
      latitude,
      longitude,
      accuracy,
    });

    return res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Location tracking failed",
    });
  }
};


// ==================================
// CHECK-OUT CONTROLLER
// ==================================

export const checkOutController = async (req, res) => {
  try {
    const {
      latitude,
      longitude,
      accuracy,
    } = req.body;

    const result = await checkOutService({
      employeeId: req.user._id,
      organizationId: req.user.organization,
      latitude,
      longitude,
      accuracy,
    });

    return res.status(200).json({
      success: true,
      message: "Attendance checkout successful",
      data: result,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Check-out failed",
    });
  }
};





// ==================================
// START LUNCH CONTROLLER
// ==================================

export const startLunchController = async (req, res) => {
  try {
    const { latitude, longitude, accuracy } = req.body;

    const result = await startLunchService({
      employeeId: req.user._id,
      organizationId: req.user.organization,
      latitude,
      longitude,
      accuracy,
    });

    return res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Lunch start failed",
    });
  }
};


// ==================================
// END LUNCH CONTROLLER
// ==================================

export const endLunchController = async (req, res) => {
  try {
    const { latitude, longitude, accuracy } = req.body;

    const result = await endLunchService({
      employeeId: req.user._id,
      organizationId: req.user.organization,
      latitude,
      longitude,
      accuracy,
    });

    return res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Lunch end failed",
    });
  }
};



export const getMyAttendanceHistoryController = async (req, res) => {
  try {
    const result = await getMyAttendanceHistoryService({
      employeeId: req.user._id,
      organizationId: req.user.organization,
      ...req.query,
    });

    return res.status(200).json({
      success: true,
      message: "Attendance history fetched successfully",
      data: result,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to fetch attendance history",
    });
  }
};


export const getOrganizationAttendanceHistoryController = async (
  req,
  res
) => {
  try {
    const result = await getOrganizationAttendanceHistoryService({
      organizationId: req.user.organization,
      ...req.query,
    });

    return res.status(200).json({
      success: true,
      message: "Organization attendance history fetched successfully",
      data: result,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to fetch organization attendance",
    });
  }
};



// ==========================================
// GET PENDING AUTO-CHECKOUT REVIEWS
// ==========================================

export const getPendingAutoCheckoutReviewsController = async (
  req,
  res
) => {
  try {
    const result = await getPendingAutoCheckoutReviewsService({
      organizationId: req.user.organization,
      ...req.query,
    });

    return res.status(200).json({
      success: true,
      message: "Pending checkout reviews fetched successfully",
      data: result,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to fetch pending reviews",
    });
  }
};


// ==========================================
// APPROVE / REJECT AUTO-CHECKOUT
// ==========================================

export const reviewAutoCheckoutController = async (req, res) => {
  try {
    const { decision } = req.body;
    const { attendanceId, sessionId } = req.params;

    const result = await reviewAutoCheckoutService({
      attendanceId,
      sessionId,
      organizationId: req.user.organization,
      adminId: req.user._id,
      decision,
    });

    return res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Checkout review failed",
    });
  }
};


// ==========================================
// GET UNRESOLVED EXCEPTIONS
// ==========================================

export const getUnresolvedExceptionsController = async (
  req,
  res
) => {
  try {
    const result = await getUnresolvedExceptionsService({
      organizationId: req.user.organization,
      ...req.query,
    });

    return res.status(200).json({
      success: true,
      message: "Attendance exceptions fetched successfully",
      data: result,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to fetch exceptions",
    });
  }
};


// ==========================================
// RESOLVE ATTENDANCE EXCEPTION
// ==========================================

export const resolveAttendanceExceptionController = async (
  req,
  res
) => {
  try {
    const { attendanceId, exceptionId } = req.params;

    const result = await resolveAttendanceExceptionService({
      attendanceId,
      exceptionId,
      organizationId: req.user.organization,
    });

    return res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to resolve exception",
    });
  }
};





export const getAdminAttendanceDashboardController = async (
  req,
  res
) => {
  try {
    const result = await getAdminAttendanceDashboardService({
      organizationId: req.user.organization,
      date: req.query.date,
    });

    return res.status(200).json({
      success: true,
      message: "Attendance dashboard fetched successfully",
      data: result,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Dashboard fetch failed",
    });
  }
};




export const correctAttendanceController = async (req, res) => {
  try {
    const { attendanceId, sessionId } = req.params;

    const {
      checkInAt,
      checkOutAt,
      reason,
    } = req.body;

    const result = await correctAttendanceService({
      attendanceId,
      sessionId,
      organizationId: req.user.organization,
      adminId: req.user._id,
      checkInAt,
      checkOutAt,
      reason,
    });

    return res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Attendance correction failed",
    });
  }
};




export const getMyTodayAttendanceController = async (req, res) => {
  try {
    const result = await getMyTodayAttendanceService({
      employeeId: req.user._id,
      organizationId: req.user.organization,
    });

    return res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to fetch today's attendance",
    });
  }
};



