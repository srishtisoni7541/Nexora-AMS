import api from "./api";

// GET ALL MANAGERS
export const getManagersService = async (params = {}) => {
  const response = await api.get("/admin/managers", { params });
   console.log("MANAGER API RESPONSE:", response.data);
  return response.data;
};

// GET MANAGER BY ID
export const getManagerByIdService = async (id) => {
  const response = await api.get(`/admin/managers/${id}`);
  return response.data;
};

// UPDATE MANAGER
export const updateManagerService = async (id, managerData) => {
  const response = await api.patch(
    `/admin/managers/${id}`,
    managerData
  );
  return response.data;
};

// UPDATE MANAGER STATUS
export const updateManagerStatusService = async (id, isActive) => {
  const response = await api.patch(
    `/admin/managers/${id}/status`,
    { isActive }
  );
  return response.data;
};

// DELETE MANAGER
export const deleteManagerService = async (id) => {
  const response = await api.delete(`/admin/managers/${id}`);
  return response.data;
};