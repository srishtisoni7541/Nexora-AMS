
import api from "./api";

const getResponseData = (response) =>
  response.data?.data ?? response.data;

export const getCompanyPolicy = async () => {
  const response = await api.get("/admin/company-policy");
  return getResponseData(response);
};

export const createCompanyPolicy = async (policyData) => {
  const response = await api.post("/admin/company-policy", policyData);
  return getResponseData(response);
};

export const updateCompanyPolicy = async (policyData) => {
  const response = await api.patch("/admin/company-policy", policyData);
  return getResponseData(response);
};
