import api from "./api";

// Get all departments
export const getDepartmentsService = async (params = {}) => {
  const response = await api.get("/admin/departments", { params });
  return response.data;
};

// Get department by ID
export const getDepartmentByIdService = async (id) => {
  const response = await api.get(`/admin/departments/${id}`);
  return response.data;
};

// Create department
export const createDepartmentService = async (data) => {
  const response = await api.post("/admin/departments", data);
  return response.data;
};

// Update department
export const updateDepartmentService = async (id, data) => {
  const response = await api.patch(`/admin/departments/${id}`, data);
  return response.data;
};

// Update department status
export const updateDepartmentStatusService = async (id, data) => {
  const response = await api.patch(
    `/admin/departments/${id}/status`,
    data
  );
  return response.data;
};

// Delete department
export const deleteDepartmentService = async (id) => {
  const response = await api.delete(`/admin/departments/${id}`);
  return response.data;
};