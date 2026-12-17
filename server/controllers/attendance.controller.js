import { checkInService, checkOutService, endLunchService, getMyAttendanceHistoryService, getOrganizationAttendanceHistoryService, startLunchService, trackEmployeeLocationService } from "../services/attendance.service.js";


export const checkInController = async (req, res) => {
  try {
    const {
      officeId,
      latitude,
      longitude,
      accuracy,
    } = req.body;

    const result = await checkInService({
      employeeId: req.user._id,
      organizationId: req.user.organization,
      officeId,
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
