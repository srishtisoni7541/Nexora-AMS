import { checkGeofenceService } from "../services/geofence.service.js";


export const checkGeofenceController = async (req, res) => {
  try {
    const {
      officeId,
      latitude,
      longitude,
      accuracy,
    } = req.body;

    const result = await checkGeofenceService({
      officeId,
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
      message: error.message || "Geofence validation failed",
    });
  }
};
