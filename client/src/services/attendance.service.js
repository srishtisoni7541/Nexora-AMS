
import api from "./api";

// Common response handler
const handleResponse = (response) => response.data?.data;

// ===============================
// EMPLOYEE ATTENDANCE APIs
// ===============================

export const getMyTodayAttendance = async () => {
  const response = await api.get("/attendance/me/today");
  return handleResponse(response);
};

export const checkIn = async (payload) => {
  const response = await api.post("/attendance/check-in", payload);
  return handleResponse(response);
};

export const checkOut = async (payload = {}) => {
  const response = await api.post("/attendance/check-out", payload);
  return handleResponse(response);
};

export const trackLocation = async (payload) => {
  const response = await api.post("/attendance/track-location", payload);
  return handleResponse(response);
};

export const startLunch = async (payload = {}) => {
  const response = await api.post("/attendance/start-lunch", payload);
  return handleResponse(response);
};

export const endLunch = async (payload = {}) => {
  const response = await api.post("/attendance/end-lunch", payload);
  return handleResponse(response);
};

export const getMyAttendanceHistory = async (params = {}) => {
  const response = await api.get("/attendance/my-history", {
    params,
  });

  return handleResponse(response);
};

// ===============================
// MANAGER ATTENDANCE APIs
// ===============================

export const getOrganizationAttendanceHistory = async (params = {}) => {
  const response = await api.get("/attendance/organization-history", {
    params,
  });

  return handleResponse(response);
};

// ===============================
// ADMIN ATTENDANCE APIs
// ===============================

export const getAdminAttendanceDashboard = async (params = {}) => {
  const response = await api.get("/attendance/admin/dashboard", {
    params,
  });

  return handleResponse(response);
};

export const getPendingAutoCheckoutReviews = async (params = {}) => {
  const response = await api.get("/attendance/admin/pending-reviews", {
    params,
  });

  return handleResponse(response);
};

export const reviewAutoCheckout = async (
  attendanceId,
  sessionId,
  payload
) => {
  const response = await api.patch(
    `/attendance/admin/${attendanceId}/sessions/${sessionId}/review`,
    payload
  );

  return handleResponse(response);
};

export const getUnresolvedExceptions = async (params = {}) => {
  const response = await api.get("/attendance/admin/exceptions", {
    params,
  });

  return handleResponse(response);
};

export const resolveAttendanceException = async (
  attendanceId,
  exceptionId,
  payload = {}
) => {
  const response = await api.patch(
    `/attendance/admin/${attendanceId}/exceptions/${exceptionId}/resolve`,
    payload
  );

  return handleResponse(response);
};

export const correctAttendance = async (
  attendanceId,
  sessionId,
  payload
) => {
  const response = await api.patch(
    `/attendance/admin/${attendanceId}/sessions/${sessionId}/correction`,
    payload
  );

  return handleResponse(response);
};
