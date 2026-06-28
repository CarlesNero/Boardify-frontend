// src/components/AuthInitializer/index.tsx
import React, { useEffect, useState } from "react";
import { useAppDispatch } from "@/store/hooks";
import { setUser, setLoading, logout } from "@/store/slices/authSlice";

interface AuthInitializerProps {
  children: React.ReactNode;
}

export const AuthInitializer: React.FC<AuthInitializerProps> = ({
  children,
}) => {
  const dispatch = useAppDispatch();
  const [isInitialized, setIsInitialized] = useState(false);
  const token = localStorage.getItem("access_token");

  useEffect(() => {
    const initAuth = async () => {
      if (!token) {
        setIsInitialized(true);
        return;
      }

      dispatch(setLoading(true));

      try {
        // Aquí iría la llamada a la API para obtener el perfil
        // dispatch(setUser(userData));
      } catch {
        localStorage.removeItem("access_token");
        localStorage.removeItem("user");
        dispatch(logout());
      } finally {
        dispatch(setLoading(false));
        setIsInitialized(true);
      }
    };

    initAuth();
  }, [dispatch, token]);

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400 text-sm">Cargando sesión...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
