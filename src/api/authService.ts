// src/api/authService.ts
import { isAxiosError } from "axios";
import api, { SESSION_URL } from "./axios";
import type { User } from "@/types";

export type LoginMode = "google" | "local";

export const loginUrl = (mode: LoginMode) => `/auth/oidc/login?mode=${mode}`;

export const authService = {
  /** Usuario de la sesión abierta, o `null` si no hay ninguna. */
  getSession: async (): Promise<User | null> => {
    try {
      return await authService.refreshProfile();
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 401) return null;
      throw error;
    }
  },

  refreshProfile: async (): Promise<User> => {
    const response = await api.get<User>(SESSION_URL);
    return response.data;
  },

  /** Cierra la sesión de Boardify y devuelve dónde cerrar la de Suite Auth. */
  logout: async (): Promise<string> => {
    const response = await api.post<{ logout_url: string }>("/auth/logout");
    return response.data.logout_url;
  },
};

export default authService;
