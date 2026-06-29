// src/store/slices/authSlice.ts
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { type AuthState, type Profile, type User } from "@/types";

const getInitialProfile = (): Profile | null => {
  const storedProfile = localStorage.getItem("selectedProfile");
  if (storedProfile) {
    try {
      return JSON.parse(storedProfile);
    } catch {
      // Ignorar
    }
  }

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
      // Ignorar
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
    },
    // ✅ Nuevo reducer para actualizar usuario y perfiles
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.isAuthenticated = true;

      // ✅ Actualizar el perfil seleccionado si existe
      if (state.selectedProfile) {
        // Buscar el perfil seleccionado en los nuevos datos
        const updatedProfile = action.payload.profiles?.find(
          (p) => p.id === state.selectedProfile?.id,
        );
        if (updatedProfile) {
          state.selectedProfile = updatedProfile;
          localStorage.setItem(
            "selectedProfile",
            JSON.stringify(updatedProfile),
          );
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
        }
      } else if (
        action.payload.profiles &&
        action.payload.profiles.length > 0
      ) {
        // Si no hay perfil seleccionado, seleccionar el primero
        state.selectedProfile = action.payload.profiles[0];
        localStorage.setItem(
          "selectedProfile",
          JSON.stringify(action.payload.profiles[0]),
        );
      }

      localStorage.setItem("user", JSON.stringify(action.payload));
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setSelectedProfile: (state, action: PayloadAction<Profile>) => {
      state.selectedProfile = action.payload;
      localStorage.setItem("selectedProfile", JSON.stringify(action.payload));
    },
    // ✅ Nuevo reducer para actualizar solo los perfiles (sin perder el usuario)
    updateProfiles: (state, action: PayloadAction<Profile[]>) => {
      if (state.user) {
        state.user.profiles = action.payload;
        // ✅ Actualizar el perfil seleccionado si existe
        if (state.selectedProfile) {
          const updatedProfile = action.payload.find(
            (p) => p.id === state.selectedProfile?.id,
          );
          if (updatedProfile) {
            state.selectedProfile = updatedProfile;
            localStorage.setItem(
              "selectedProfile",
              JSON.stringify(updatedProfile),
            );
          }
        }
        localStorage.setItem("user", JSON.stringify(state.user));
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
  updateProfiles,
} = authSlice.actions;

export default authSlice.reducer;
