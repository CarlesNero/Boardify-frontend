// src/components/AuthInitializer/index.tsx
import React, { useEffect, useState } from "react";
import { useAppDispatch } from "@/store/hooks";
import {
  setUser,
  setLoading,
  logout,
  setSelectedProfile,
} from "@/store/slices/authSlice";
import { AppSkeleton } from "@/components/AppSkeleton";
import authService from "@/api/authService";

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
        // ✅ Obtener el usuario completo
        const userData = await authService.getProfile();

        if (userData) {
          // ✅ 1. Guardar el usuario en Redux
          dispatch(setUser(userData));

          // ✅ 2. Restaurar el perfil seleccionado
          const storedProfileId = localStorage.getItem("selectedProfileId");

          if (
            storedProfileId &&
            userData.profiles &&
            userData.profiles.length > 0
          ) {
            // Buscar el perfil guardado por ID
            const savedProfile = userData.profiles.find(
              (p) => p.id === parseInt(storedProfileId),
            );

            if (savedProfile) {
              // ✅ Perfil encontrado, seleccionarlo

              dispatch(setSelectedProfile(savedProfile));
            } else {
              // ❌ Perfil no encontrado, seleccionar el primero

              dispatch(setSelectedProfile(userData.profiles[0]));
            }
          } else if (userData.profiles && userData.profiles.length > 0) {
            // ✅ No hay perfil guardado, seleccionar el primero

            dispatch(setSelectedProfile(userData.profiles[0]));
          }
        }
      } catch (error) {
        console.error("Error al cargar perfil:", error);
        localStorage.removeItem("access_token");
        localStorage.removeItem("user");
        localStorage.removeItem("selectedProfile");
        localStorage.removeItem("selectedProfileId");
        dispatch(logout());
      } finally {
        dispatch(setLoading(false));
        setIsInitialized(true);
      }
    };

    initAuth();
  }, [dispatch, token]);

  if (!isInitialized) {
    return <AppSkeleton />;
  }

  return <>{children}</>;
};
