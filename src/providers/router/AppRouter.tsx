// src/providers/AppRouter.tsx
import { Routes, Route } from "react-router-dom";
import { Suspense, lazy } from "react";
import { AuthInitializer } from "@/components/AuthInitializer";
import { MainLayout } from "@/layouts/MainLayout";
import { AuthLayout } from "@/layouts/AuthLayout";
import { routePaths, AppRoutes } from "@/config/router/routePaths";
import ProtectedRoute from "@/components/ProtectedRoute";
import PublicRoute from "@/components/PublicRoute";
import ProfilePage from "@/pages/Profile/ProfilePage";

const HomePage = lazy(() => import("@/pages/Home/HomePage"));
const LoginPage = lazy(() => import("@/pages/Login/LoginPage"));
const RegisterPage = lazy(() => import("@/pages/Register/RegisterPage"));

export const AppRouter = () => {
  return (
    <AuthInitializer>
      <Suspense fallback={<div>Cargando...</div>}>
        <Routes>
          {/* ✅ Rutas públicas - sin autenticación */}
          <Route element={<AuthLayout />}>
            <Route
              path={routePaths[AppRoutes.LOGIN]}
              element={
                <PublicRoute>
                  <LoginPage />
                </PublicRoute>
              }
            />
            <Route
              path={routePaths[AppRoutes.REGISTER]}
              element={
                <PublicRoute>
                  <RegisterPage />
                </PublicRoute>
              }
            />
          </Route>

          {/* ✅ Rutas protegidas - requieren autenticación */}
          <Route element={<MainLayout />}>
            {/* ✅ IMPORTANTE: Home también debe estar protegido */}
            <Route
              path={routePaths[AppRoutes.HOME]}
              element={
                <ProtectedRoute>
                  <HomePage />
                </ProtectedRoute>
              }
            />
            <Route
              path={routePaths[AppRoutes.PROFILE]}
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
          </Route>
        </Routes>
      </Suspense>
    </AuthInitializer>
  );
};
