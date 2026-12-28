// src/api/axios.ts
import axios from "axios";
import { routePaths, AppRoutes } from "@/config/router/routePaths";

export const SESSION_URL = "/auth/me";

// La API se sirve en el mismo origen: la sesión va en una cookie HttpOnly.
export const api = axios.create({
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && error.config?.url !== SESSION_URL) {
      window.location.assign(routePaths[AppRoutes.LOGIN]);
    }
    return Promise.reject(error);
  },
);

export default api;
