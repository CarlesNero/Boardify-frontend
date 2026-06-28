// src/components/ProtectedRoute/index.tsx
import React from "react";
import { Navigate } from "react-router-dom";
import { useAppSelector } from "@/store/hooks";
import { routePaths, AppRoutes } from "@/config/router/routePaths";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAppSelector((state) => state.auth);

  if (isLoading) {
    return <div>Cargando...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to={routePaths[AppRoutes.LOGIN]} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
