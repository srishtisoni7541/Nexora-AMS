
import api from "./api";

export const loginService = async (credentials) => {
  const response = await api.post("/auth/login", credentials);

  // Supports both { data: { accessToken } } and { accessToken }
  const result = response.data?.data ?? response.data;

  if (!result?.accessToken) {
    throw new Error("Access token not received from server");
  }

  localStorage.setItem("accessToken", result.accessToken);
  localStorage.setItem("user", JSON.stringify(result.user));

  return result;
};

export const logoutService = () => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("user");
};
