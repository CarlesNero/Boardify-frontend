import authService from "@/api/authService";
import { configProfile, profileService } from "@/api/profileService";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setUser, setSelectedProfile } from "@/store/slices/authSlice";
import { useState, useEffect, useMemo, useCallback } from "react";
import type { Profile, User } from "@/types";

export const useProfile = () => {
  const dispatch = useAppDispatch();
  const { user, selectedProfile } = useAppSelector((state) => state.auth);
  const [theme, setTheme] = useState(user?.config?.theme || "dark");
  const [location, setLocation] = useState(user?.config?.location || "es");
  const [isSaving, setIsSaving] = useState(false);
  const [editingProfileId, setEditingProfileId] = useState<number | null>(null);
  const [editingProfileName, setEditingProfileName] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  const profiles = useMemo(
    () =>
      [...(user?.profiles || [])].sort(
        (a, b) => (a.position || 0) - (b.position || 0) || a.id - b.id,
      ),
    [user?.profiles],
  );

  const selectedProfileId = selectedProfile?.id;
  const applyUser = useCallback(
    (updatedUser: User) => {
      dispatch(setUser(updatedUser));
      const currentProfile = updatedUser.profiles?.find(
        (p) => p.id === selectedProfileId,
      );
      if (currentProfile) dispatch(setSelectedProfile(currentProfile));
    },
    [dispatch, selectedProfileId],
  );

  const refreshUser = async () => {
    try {
      applyUser(await authService.refreshProfile());
    } catch (error) {
      console.error("Error al refrescar perfil:", error);
    }
  };

  const handleSaveConfig = async () => {
    setIsSaving(true);
    setSaveMessage("");
    try {
      await configProfile.updateConfig({ theme, location });
      await refreshUser();
      setSaveMessage("Guardado");
    } catch (error) {
      console.error("Error al guardar configuración:", error);
      setSaveMessage("No se ha podido guardar. Inténtalo otra vez.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleMoveUp = async (profileId: number) => {
    const currentIndex = profiles.findIndex((p) => p.id === profileId);
    if (currentIndex === 0) return;

    const newProfiles = [...profiles];
    [newProfiles[currentIndex], newProfiles[currentIndex - 1]] = [
      newProfiles[currentIndex - 1],
      newProfiles[currentIndex],
    ];

    const updatedProfiles = newProfiles.map((p, idx) => ({
      ...p,
      position: idx,
    }));

    await saveProfileOrder(updatedProfiles);
  };

  const handleMoveDown = async (profileId: number) => {
    const currentIndex = profiles.findIndex((p) => p.id === profileId);
    if (currentIndex === profiles.length - 1) return;

    const newProfiles = [...profiles];
    [newProfiles[currentIndex], newProfiles[currentIndex + 1]] = [
      newProfiles[currentIndex + 1],
      newProfiles[currentIndex],
    ];

    const updatedProfiles = newProfiles.map((p, idx) => ({
      ...p,
      position: idx,
    }));

    await saveProfileOrder(updatedProfiles);
  };

  const saveProfileOrder = async (newProfiles: Profile[]) => {
    try {
      const profileIds = newProfiles.map((p) => p.id);

      if (user) {
        const updatedUser = { ...user, profiles: newProfiles };
        dispatch(setUser(updatedUser));
      }

      await profileService.reorderProfiles(profileIds);
    } catch (error) {
      console.error("Error al reordenar perfiles:", error);
      alert("No se ha podido guardar el orden");
      // Revertir al estado anterior
      await refreshUser();
    }
  };

  const handleEditProfile = async (profileId: number, newName: string) => {
    if (!newName.trim()) {
      alert("El nombre no puede estar vacío");
      return;
    }
    try {
      await profileService.updateProfile(profileId, { name: newName });
      await refreshUser();
      setEditingProfileId(null);
    } catch (error) {
      console.error("Error al editar perfil:", error);
      alert("No se ha podido guardar el nombre");
    }
  };

  const handleDeleteProfile = async (profileId: number) => {
    if (profileId === selectedProfile?.id) {
      alert("No puedes eliminar el perfil activo. Cambia antes a otro perfil.");
      return;
    }
    if (
      !confirm(
        "¿Eliminar este perfil? También se eliminan sus marcadores. No se puede deshacer.",
      )
    )
      return;

    try {
      await profileService.deleteProfile(profileId);
      await refreshUser();
    } catch (error) {
      console.error("Error al eliminar perfil:", error);
      alert("No se ha podido eliminar el perfil");
    }
  };

  useEffect(() => {
    authService
      .refreshProfile()
      .then(applyUser)
      .catch((error) => console.error("Error al refrescar perfil:", error));
  }, [applyUser]);

  return {
    theme,
    saveMessage,
    isSaving,
    editingProfileId,
    editingProfileName,
    user,
    location,
    selectedProfile,
    profiles,
    setLocation,
    setTheme,
    handleDeleteProfile,
    handleEditProfile,
    handleMoveDown,
    handleMoveUp,
    handleSaveConfig,
    setEditingProfileId,
    setEditingProfileName,
  };
};
