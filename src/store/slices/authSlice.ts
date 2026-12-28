// src/store/slices/authSlice.ts
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { type AuthState, type Profile, type User } from "@/types";
import { selectedProfileStorage } from "@/store/selectedProfileStorage";

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  selectedProfile: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User>) => {
      const { profiles = [] } = action.payload;
      const selectedId =
        state.selectedProfile?.id ?? selectedProfileStorage.get();

      state.user = action.payload;
      state.isAuthenticated = true;
      state.selectedProfile =
        profiles.find((profile) => profile.id === selectedId) ??
        profiles[0] ??
        null;
      if (state.selectedProfile) {
        selectedProfileStorage.set(state.selectedProfile.id);
      }
    },
    setSelectedProfile: (state, action: PayloadAction<Profile>) => {
      state.selectedProfile = action.payload;
      selectedProfileStorage.set(action.payload.id);

      const profiles = state.user?.profiles;
      const index =
        profiles?.findIndex((profile) => profile.id === action.payload.id) ??
        -1;
      if (profiles && index >= 0) profiles[index] = action.payload;
    },
  },
});

export const { setUser, setSelectedProfile } = authSlice.actions;

export default authSlice.reducer;
