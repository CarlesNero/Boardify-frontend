import { Routes, Route } from "react-router-dom";
import { Suspense, lazy } from "react";
import { AppSkeleton } from "@/components/AppSkeleton";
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
      <Suspense fallback={<AppSkeleton />}>
        <Routes>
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

          <Route element={<MainLayout />}>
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
