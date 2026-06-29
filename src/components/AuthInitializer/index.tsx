// src/components/AuthInitializer/index.tsx
import React, { useEffect, useState } from "react";
import { useAppDispatch } from "@/store/hooks";
import {
  setUser,
  setLoading,
  logout,
  setSelectedProfile,
} from "@/store/slices/authSlice";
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

        console.log("🔍 Datos del usuario cargados:", {
          id: userData.id,
          email: userData.email,
          profiles: userData.profiles?.map((p) => ({
            id: p.id,
            name: p.name,
            bookmarksCount: p.bookmarks?.length || 0,
          })),
        });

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
              console.log(
                "✅ Perfil restaurado:",
                savedProfile.name,
                "con",
                savedProfile.bookmarks?.length,
                "bookmarks",
              );
              dispatch(setSelectedProfile(savedProfile));
            } else {
              // ❌ Perfil no encontrado, seleccionar el primero
              console.log(
                "⚠️ Perfil guardado no encontrado, seleccionando el primero",
              );
              dispatch(setSelectedProfile(userData.profiles[0]));
            }
          } else if (userData.profiles && userData.profiles.length > 0) {
            // ✅ No hay perfil guardado, seleccionar el primero
            console.log(
              "✅ Seleccionando primer perfil:",
              userData.profiles[0].name,
            );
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
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-gray text-sm">Cargando sesión...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
