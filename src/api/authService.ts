// src/api/authService.ts
import api from "./axios";
import {
  type LoginCredentials,
  type RegisterData,
  type AuthResponse,
  type User,
} from "@/types";

export const authService = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>("/auth/login", credentials);
    return response.data;
  },

  register: async (userData: RegisterData): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>("/auth/register", userData);
    return response.data;
  },

  getProfile: async (): Promise<User> => {
    const response = await api.get<User>("/auth/me");
    return response.data;
  },

  // ✅ Nuevo método para refrescar el perfil
  refreshProfile: async (): Promise<User> => {
    const response = await api.get<User>("/auth/me");
    return response.data;
  },

  logout: async (): Promise<{ success: boolean }> => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    localStorage.removeItem("selectedProfile");
    return { success: true };
  },
};

export default authService;
