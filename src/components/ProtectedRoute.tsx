import React from "react";
import { Navigate } from "react-router-dom";
import { useAppSelector } from "@/store/hooks";
import { routePaths, AppRoutes } from "@/config/router/routePaths";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  if (!isAuthenticated) {
    return <Navigate to={routePaths[AppRoutes.LOGIN]} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
