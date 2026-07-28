import authService from "@/api/authService";
import { configProfile, profileService } from "@/api/profileService";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setUser, setSelectedProfile } from "@/store/slices/authSlice";
import { useState, useEffect } from "react";

export const useProfile = () => {
  const dispatch = useAppDispatch();
  const { user, selectedProfile } = useAppSelector((state) => state.auth);
  const [theme, setTheme] = useState(user?.config?.theme || "dark");
  const [location, setLocation] = useState(user?.config?.location || "es");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editingProfileId, setEditingProfileId] = useState<number | null>(null);
  const [editingProfileName, setEditingProfileName] = useState("");
  const [localProfiles, setLocalProfiles] = useState<any[]>([]);

  useEffect(() => {
    if (user?.profiles) {
      const sorted = [...user.profiles].sort(
        (a, b) => (a.position || 0) - (b.position || 0),
      );
      setLocalProfiles(sorted);
    }
  }, [user?.profiles]);

  const profiles = localProfiles;

  const refreshUser = async () => {
    setIsLoading(true);
    try {
      const updatedUser = await authService.refreshProfile();
      dispatch(setUser(updatedUser));
      if (updatedUser.profiles && updatedUser.profiles.length > 0) {
        const currentProfile = updatedUser.profiles.find(
          (p) => p.id === selectedProfile?.id,
        );
        if (currentProfile) {
          dispatch(setSelectedProfile(currentProfile));
        }
      }
    } catch (error) {
      console.error("Error al refrescar perfil:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveConfig = async () => {
    setIsSaving(true);
    try {
      await configProfile.updateConfig({ theme, location });
      await refreshUser();
      alert("Configuración guardada correctamente");
    } catch (error) {
      console.error("Error al guardar configuración:", error);
      alert("Error al guardar la configuración");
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

  const saveProfileOrder = async (newProfiles: typeof profiles) => {
    try {
      const profileIds = newProfiles.map((p) => p.id);

      setLocalProfiles(newProfiles);

      if (user) {
        const updatedUser = { ...user, profiles: newProfiles };
        dispatch(setUser(updatedUser));
      }

      await profileService.reorderProfiles(profileIds);
    } catch (error) {
      console.error("Error al reordenar perfiles:", error);
      alert("Error al reordenar perfiles");
      // Revertir al estado anterior
      await refreshUser();
    }
  };

  const handleEditProfile = async (profileId: number, newName: string) => {
    if (!newName.trim()) {
      alert("El nombre no puede estar vacío");
      return;
    }
    setIsLoading(true);
    try {
      await profileService.updateProfile(profileId, { name: newName });
      await refreshUser();
      setEditingProfileId(null);
    } catch (error) {
      console.error("Error al editar perfil:", error);
      alert("Error al editar el perfil");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteProfile = async (profileId: number) => {
    if (profileId === selectedProfile?.id) {
      alert("No puedes eliminar el perfil que está activo");
      return;
    }
    if (!confirm("¿Estás seguro de que quieres eliminar este perfil?")) return;

    setIsLoading(true);
    try {
      await profileService.deleteProfile(profileId);
      await refreshUser();
    } catch (error) {
      console.error("Error al eliminar perfil:", error);
      alert("Error al eliminar el perfil");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);
  return {
    theme,
    isLoading,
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
