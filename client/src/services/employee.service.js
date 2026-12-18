
import api from "./api";

export const getEmployeesService = async (params = {}) => {
  const response = await api.get("/admin/employees", { params });
  console.log(response.data);
  return response.data;
};

export const createEmployeeService = async (employeeData) => {
  const response = await api.post("/admin/employees", employeeData);
  return response.data;
};

export const getEmployeeByIdService = async (id) => {
  const response = await api.get(`/admin/employees/${id}`);
  return response.data;
};

export const updateEmployeeService = async (id, employeeData) => {
  const response = await api.patch(`/admin/employees/${id}`, employeeData);
  return response.data;
};

export const updateEmployeeStatusService = async (id, isActive) => {
  const response = await api.patch(`/admin/employees/${id}/status`, {
    isActive,
  });
  return response.data;
};

export const deleteEmployeeService = async (id) => {
  const response = await api.delete(`/admin/employees/${id}`);
  return response.data;
};
