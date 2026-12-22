
import api from "./api";

// Login
export const loginService = async (credentials) => {
  const response = await api.post("/auth/login", credentials);

  const result = response.data?.data ?? response.data;

  if (!result?.accessToken) {
    throw new Error("Access token not received from server");
  }

  localStorage.setItem("accessToken", result.accessToken);
  localStorage.setItem("user", JSON.stringify(result.user));

  return result;
};

// Logout
export const logoutService = () => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("user");
};

// Get My Profile
export const getMyProfileService = async () => {
  const response = await api.get("/auth/me");

  return response.data?.data ?? response.data;
};

// Update My Profile
export const updateMyProfileService = async (formData) => {
  const response = await api.patch("/auth/me", formData);

  return response.data?.data ?? response.data;
};
