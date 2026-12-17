
import { createContext, useEffect, useState } from "react";
import api from "../services/api";
import { loginService } from "../services/auth.service";
import {
  registerOrganization as registerOrganizationAPI,
} from "../services/organisation.services";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const isAuthenticated = Boolean(user);

  // LOGIN
  const login = async (credentials) => {
    const result = await loginService(credentials);

    if (!result?.user) {
      throw new Error("User details missing in login response");
    }

    setUser(result.user);
    return result;
  };

  // REGISTER ORGANIZATION
  const register = async (organizationData) => {
    const result = await registerOrganizationAPI(organizationData);

    return result;
  };

  // FETCH LOGGED-IN USER
  const getCurrentUser = async () => {
    const token = localStorage.getItem("accessToken");

    if (!token) {
      setUser(null);
      return null;
    }

    try {
      const response = await api.get("/auth/me");

      const currentUser =
        response.data?.data?.user ?? response.data?.data;

      if (!currentUser) {
        throw new Error("Invalid current user response");
      }

      setUser(currentUser);
      return currentUser;
    } catch (error) {
      localStorage.removeItem("accessToken");
      setUser(null);
      throw error;
    }
  };

  // LOGOUT
  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      localStorage.removeItem("accessToken");
      setUser(null);
    }
  };

  // RESTORE SESSION ON REFRESH
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        await getCurrentUser();
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        isAuthenticated,
        login,
        register,
        logout,
        getCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
