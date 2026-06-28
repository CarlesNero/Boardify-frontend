// src/components/PublicRoute/index.tsx
import React from "react";
import { Navigate } from "react-router-dom";
import { useAppSelector } from "@/store/hooks";
import { routePaths, AppRoutes } from "@/config/router/routePaths";

interface PublicRouteProps {
  children: React.ReactNode;
}

const PublicRoute: React.FC<PublicRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAppSelector((state) => state.auth);

  if (isLoading) {
    return <div>Cargando...</div>;
  }

  if (isAuthenticated) {
    return <Navigate to={routePaths[AppRoutes.HOME]} replace />;
  }

  return <>{children}</>;
};

export default PublicRoute;
