
import api from "./api";

export const getOffices = async (params = {}) => {
  const response = await api.get("/admin/offices", { params });
  return response.data.data;
};

export const createOffice = async (officeData) => {
  const response = await api.post("/admin/offices", officeData);
  return response.data;
};

export const updateOffice = async (id, officeData) => {
  const response = await api.patch(`/admin/offices/${id}`, officeData);
  return response.data;
};

export const updateOfficeStatus = async (id, isActive) => {
  const response = await api.patch(`/admin/offices/${id}/status`, {
    isActive,
  });
  return response.data;
};

export const deleteOffice = async (id) => {
  const response = await api.delete(`/admin/offices/${id}`);
  return response.data;
};
