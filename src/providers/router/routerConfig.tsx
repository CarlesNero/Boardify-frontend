// src/config/router/routerConfig.tsx
import { lazy } from "react";
import type { RouteProps } from "react-router";
import { routePaths, AppRoutes } from "@/config/router/routePaths";
import ProtectedRoute from "@/components/ProtectedRoute";
import PublicRoute from "@/components/PublicRoute";

// Lazy loading para mejor performance
const HomePage = lazy(() => import("@/pages/Home/HomePage"));
const LoginPage = lazy(() => import("@/pages/Login/LoginPage"));
const RegisterPage = lazy(() => import("@/pages/Register/RegisterPage"));
/* const DashboardPage = lazy(() => import("@/pages/Dashboard/DashboardPage"));
const ProfilePage = lazy(() => import("@/pages/Profile/ProfilePage"));
const NotFoundPage = lazy(() => import("@/pages/NotFound/NotFoundPage")); */

export const routeConfig: RouteProps[] = [
  // Rutas públicas (solo para no autenticados)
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
  // Rutas protegidas (requieren autenticación)
  {
    path: routePaths[AppRoutes.HOME],
    element: (
      <ProtectedRoute>
        <HomePage />
      </ProtectedRoute>
    ),
  },
  /*   {
    path: routePaths[AppRoutes.DASHBOARD],
    element: (
      <ProtectedRoute>
        <DashboardPage />
      </ProtectedRoute>
    ),
  },
  {
    path: routePaths[AppRoutes.PROFILE],
    element: (
      <ProtectedRoute>
        <ProfilePage />
      </ProtectedRoute>
    ),
  },
  // Ruta 404
  {
    path: "*",
    element: <NotFoundPage />,
  }, */
];
