// src/components/AuthInitializer/index.tsx
import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAppDispatch } from "@/store/hooks";
import { setUser } from "@/store/slices/authSlice";
import { selectedProfileStorage } from "@/store/selectedProfileStorage";
import { AppSkeleton } from "@/components/AppSkeleton";
import { Button } from "@/components/common";
import authService from "@/api/authService";

const PROFILE_PARAM = "perfil";
// Versiones anteriores guardaban aquí el token y los datos del usuario.
const LEGACY_KEYS = ["access_token", "user", "selectedProfile"];

interface AuthInitializerProps {
  children: React.ReactNode;
}

export const AuthInitializer: React.FC<AuthInitializerProps> = ({
  children,
}) => {
  const dispatch = useAppDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const requestedProfile = searchParams.get(PROFILE_PARAM);

  const loadSession = useCallback(async () => {
    try {
      const user = await authService.getSession();
      if (user) dispatch(setUser(user));
      else selectedProfileStorage.clear();
      setStatus("ready");
    } catch (error) {
      console.error("Error al cargar la sesión:", error);
      setStatus("error");
    }
  }, [dispatch]);

  useEffect(() => {
    LEGACY_KEYS.forEach((key) => localStorage.removeItem(key));
    // El hub enlaza cada perfil con ?perfil=<id>.
    const profileId = Number(
      new URLSearchParams(window.location.search).get(PROFILE_PARAM),
    );
    if (profileId) selectedProfileStorage.set(profileId);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadSession();
  }, [loadSession]);

  useEffect(() => {
    if (status !== "ready" || requestedProfile === null) return;
    setSearchParams(
      (params) => {
        params.delete(PROFILE_PARAM);
        return params;
      },
      { replace: true },
    );
  }, [status, requestedProfile, setSearchParams]);

  if (status === "loading") return <AppSkeleton />;

  if (status === "error") {
    return (
      <main
        role="alert"
        className="min-h-screen flex flex-col items-center justify-center gap-4 p-4 text-center"
      >
        <p className="text-white">No se ha podido conectar con Boardify.</p>
        <Button
          theme="primary"
          onClick={() => {
            setStatus("loading");
            loadSession();
          }}
        >
          Reintentar
        </Button>
      </main>
    );
  }

  return <>{children}</>;
};
