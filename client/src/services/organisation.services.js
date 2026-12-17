
import api from "./api";

export const registerOrganization = async (payload) => {
  const response = await api.post("/organisation", payload);
  return response.data;
};
