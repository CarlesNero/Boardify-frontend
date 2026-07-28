import { lazy } from "react";
import type { RouteProps } from "react-router";
import { routePaths, AppRoutes } from "@/config/router/routePaths";
import ProtectedRoute from "@/components/ProtectedRoute";
import PublicRoute from "@/components/PublicRoute";

const HomePage = lazy(() => import("@/pages/Home/HomePage"));
const LoginPage = lazy(() => import("@/pages/Login/LoginPage"));
const RegisterPage = lazy(() => import("@/pages/Register/RegisterPage"));

export const routeConfig: RouteProps[] = [
  {
    path: routePaths[AppRoutes.LOGIN],
    element: (
      <PublicRoute>
        <LoginPage />
      </PublicRoute>
    ),
  },
  {
    path: routePaths[AppRoutes.REGISTER],
    element: (
      <PublicRoute>
        <RegisterPage />
      </PublicRoute>
    ),
  },

  {
    path: routePaths[AppRoutes.HOME],
    element: (
      <ProtectedRoute>
        <HomePage />
      </ProtectedRoute>
    ),
  },
];
