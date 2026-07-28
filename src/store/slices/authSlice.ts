// src/store/slices/authSlice.ts
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { type AuthState, type Profile, type User } from "@/types";

const getInitialProfile = (): Profile | null => {
  // 1. Intentar obtener de localStorage
  const storedProfile = localStorage.getItem("selectedProfile");
  if (storedProfile) {
    try {
      return JSON.parse(storedProfile);
    } catch {
      // Si el JSON está corrupto, ignorar
    }
  }

  // 2. Intentar obtener del usuario guardado
  const storedUser = localStorage.getItem("user");
  if (storedUser) {
    try {
      const user = JSON.parse(storedUser);
      if (
        user?.profiles &&
        Array.isArray(user.profiles) &&
        user.profiles.length > 0
      ) {
        return user.profiles[0];
      }
    } catch {
      // Si el JSON está corrupto, ignorar
    }
  }

  return null;
};

const initialState: AuthState = {
  token: localStorage.getItem("access_token") || null,
  user: localStorage.getItem("user")
    ? JSON.parse(localStorage.getItem("user")!)
    : null,
  isAuthenticated: !!localStorage.getItem("access_token"),
  isLoading: false,
  selectedProfile: getInitialProfile(),
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ token: string; user: User }>,
    ) => {
      const { token, user } = action.payload;
      state.token = token;
      state.user = user;
      state.isAuthenticated = true;

      if (user.profiles && user.profiles.length > 0) {
        state.selectedProfile = user.profiles[0];
        localStorage.setItem(
          "selectedProfile",
          JSON.stringify(user.profiles[0]),
        );
        localStorage.setItem("selectedProfileId", String(user.profiles[0].id));
      }

      localStorage.setItem("access_token", token);
      localStorage.setItem("user", JSON.stringify(user));
    },
    logout: (state) => {
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
      state.selectedProfile = null;
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      localStorage.removeItem("selectedProfile");
      localStorage.removeItem("selectedProfileId");
    },
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.isAuthenticated = true;

      // ✅ Si ya hay un perfil seleccionado, mantenerlo y actualizarlo con los nuevos datos
      if (state.selectedProfile) {
        const updatedProfile = action.payload.profiles?.find(
          (p) => p.id === state.selectedProfile?.id,
        );
        if (updatedProfile) {
          state.selectedProfile = updatedProfile;
          localStorage.setItem(
            "selectedProfile",
            JSON.stringify(updatedProfile),
          );
          localStorage.setItem("selectedProfileId", String(updatedProfile.id));
        } else if (
          action.payload.profiles &&
          action.payload.profiles.length > 0
        ) {
          // Si el perfil seleccionado ya no existe, seleccionar el primero
          state.selectedProfile = action.payload.profiles[0];
          localStorage.setItem(
            "selectedProfile",
            JSON.stringify(action.payload.profiles[0]),
          );
          localStorage.setItem(
            "selectedProfileId",
            String(action.payload.profiles[0].id),
          );
        }
      } else if (
        action.payload.profiles &&
        action.payload.profiles.length > 0
      ) {
        // ✅ Si no hay perfil seleccionado, seleccionar el primero
        state.selectedProfile = action.payload.profiles[0];
        localStorage.setItem(
          "selectedProfile",
          JSON.stringify(action.payload.profiles[0]),
        );
        localStorage.setItem(
          "selectedProfileId",
          String(action.payload.profiles[0].id),
        );
      }

      localStorage.setItem("user", JSON.stringify(action.payload));
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setSelectedProfile: (state, action: PayloadAction<Profile>) => {
      // ✅ Asegurar que el perfil seleccionado tiene todos los datos (incluyendo bookmarks)
      state.selectedProfile = action.payload;
      localStorage.setItem("selectedProfile", JSON.stringify(action.payload));
      localStorage.setItem("selectedProfileId", String(action.payload.id));

      // ✅ También actualizar el perfil en el usuario si existe
      if (state.user) {
        const profileIndex = state.user.profiles?.findIndex(
          (p) => p.id === action.payload.id,
        );
        if (
          profileIndex !== undefined &&
          profileIndex >= 0 &&
          state.user.profiles
        ) {
          state.user.profiles[profileIndex] = action.payload;
          localStorage.setItem("user", JSON.stringify(state.user));
        }
      }
    },
  },
});

export const {
  setCredentials,
  logout,
  setUser,
  setLoading,
  setSelectedProfile,
} = authSlice.actions;

export default authSlice.reducer;
