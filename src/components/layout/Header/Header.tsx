import { useState, useRef, useEffect, useId, useMemo } from "react";
import TerminalIcon from "@mui/icons-material/Terminal";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import LogoutIcon from "@mui/icons-material/Logout";
import SettingsIcon from "@mui/icons-material/Settings";
import AddIcon from "@mui/icons-material/Add";
import CheckIcon from "@mui/icons-material/Check";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { Link } from "react-router-dom";
import { AppRoutes, routePaths } from "@/config/router/routePaths";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setSelectedProfile, setUser } from "@/store/slices/authSlice";
import { selectedProfileStorage } from "@/store/selectedProfileStorage";
import type { Profile } from "@/types";
import authService from "@/api/authService";
import { profileService } from "@/api/profileService";
import { ProfileModal, EditProfileModal } from "@/components/common";

const SUITE_ACCOUNT_URL = "https://auth.csanchezm.es/cuenta";

const menuItemClass =
  "flex items-center gap-3 w-full min-h-11 px-4 py-2 text-left text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors disabled:opacity-60";

export const Header = () => {
  const dispatch = useAppDispatch();
  const { user, selectedProfile } = useAppSelector((state) => state.auth);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);
  const [loadingProfileId, setLoadingProfileId] = useState<number | null>(null);
  const [isDeletingProfile, setIsDeletingProfile] = useState<number | null>(
    null,
  );

  const [isLeaving, setIsLeaving] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const accountName = user?.user || user?.email.split("@")[0] || "";

  const profiles = useMemo(
    () =>
      [...(user?.profiles || [])].sort(
        (a, b) => (a.position || 0) - (b.position || 0) || a.id - b.id,
      ),
    [user?.profiles],
  );

  useEffect(() => {
    if (!isMenuOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  const handleLogout = async () => {
    setIsLeaving(true);
    try {
      const logoutUrl = await authService.logout();
      selectedProfileStorage.clear();
      window.location.assign(logoutUrl);
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
      setIsLeaving(false);
      alert("No se ha podido cerrar la sesión. Inténtalo otra vez.");
    }
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleSelectProfile = async (profile: Profile) => {
    if (loadingProfileId === profile.id) return;
    if (selectedProfile?.id === profile.id) {
      setIsMenuOpen(false);
      return;
    }

    setLoadingProfileId(profile.id);

    try {
      dispatch(setSelectedProfile(profile));
      const updatedUser = await authService.refreshProfile();
      dispatch(setUser(updatedUser));

      const updatedProfile = updatedUser.profiles?.find(
        (p) => p.id === profile.id,
      );
      if (updatedProfile) {
        dispatch(setSelectedProfile(updatedProfile));
      }

      setIsMenuOpen(false);
    } catch (error) {
      console.error("Error al recargar perfiles:", error);
    } finally {
      setLoadingProfileId(null);
    }
  };

  const handleEditProfile = (profile: Profile) => {
    setEditingProfile(profile);
    setIsEditProfileModalOpen(true);
    setIsMenuOpen(false);
  };

  const handleDeleteProfile = async (profile: Profile) => {
    if (selectedProfile?.id === profile.id) {
      alert("No puedes eliminar el perfil activo. Cambia antes a otro perfil.");
      return;
    }

    if (
      !confirm(
        `¿Eliminar el perfil "${profile.name}"? También se eliminan sus marcadores. No se puede deshacer.`,
      )
    ) {
      return;
    }

    setIsDeletingProfile(profile.id);
    try {
      await profileService.deleteProfile(profile.id);
      await refreshProfiles();

      const updatedUser = await authService.refreshProfile();
      if (updatedUser.profiles && updatedUser.profiles.length > 0) {
        dispatch(setSelectedProfile(updatedUser.profiles[0]));
      }
    } catch (error) {
      console.error("Error al eliminar perfil:", error);
      alert("No se ha podido eliminar el perfil");
    } finally {
      setIsDeletingProfile(null);
    }
  };

  const refreshProfiles = async () => {
    try {
      const updatedUser = await authService.refreshProfile();
      dispatch(setUser(updatedUser));

      if (updatedUser.profiles && updatedUser.profiles.length > 0) {
        const stillExists = updatedUser.profiles.some(
          (p) => p.id === selectedProfile?.id,
        );
        if (!stillExists) {
          dispatch(setSelectedProfile(updatedUser.profiles[0]));
        }
      }
    } catch (error) {
      console.error("Error al refrescar perfiles:", error);
    }
  };

  return (
    <header className="flex items-center justify-between min-h-16 px-4 py-3 text-white max-w-7xl mx-auto">
      <div className="flex items-center gap-8">
        <div className="flex items-center space-x-2">
          <TerminalIcon />
          <Link to="/" className="text-xl font-bold mb-0.5">
            Boardify
          </Link>
        </div>
        <nav className="hidden md:flex">
          <ul className="flex space-x-4">
            {profiles.map((profile) => (
              <li key={profile.id}>
                <Link
                  to="/"
                  onClick={() => handleSelectProfile(profile)}
                  aria-current={
                    selectedProfile?.id === profile.id ? "true" : undefined
                  }
                  className={`flex items-center h-10 text-sm font-medium transition-colors ${
                    selectedProfile?.id === profile.id
                      ? "text-primary-light"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  {profile.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative" ref={menuRef}>
          <button
            ref={menuButtonRef}
            type="button"
            onClick={toggleMenu}
            aria-expanded={isMenuOpen}
            aria-controls={menuId}
            className="flex items-center gap-2 min-h-11 py-1 pl-1 pr-2 rounded-full border border-gray-700 text-sm font-medium text-white hover:border-gray-500 transition-colors"
          >
            <span
              aria-hidden="true"
              className="grid place-items-center w-8 h-8 shrink-0 rounded-full bg-primary font-bold uppercase"
            >
              {accountName.charAt(0)}
            </span>
            <span className="sr-only">Cuenta de</span>{" "}
            <span className="max-w-24 sm:max-w-40 truncate">{accountName}</span>
            <ExpandMoreIcon
              aria-hidden="true"
              fontSize="small"
              className={`text-gray-400 transition-transform ${isMenuOpen ? "rotate-180" : ""}`}
            />
          </button>

          {isMenuOpen && (
            <div
              id={menuId}
              className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] bg-gray-800 rounded-lg shadow-lg pb-1 z-20 border border-gray-700 max-h-[80vh] overflow-y-auto"
            >
              <div className="px-4 py-3 border-b border-gray-700">
                <p className="text-sm font-medium text-white truncate">
                  {accountName}
                </p>
                <p className="text-sm text-gray-400 [overflow-wrap:anywhere]">
                  {user?.email}
                </p>
              </div>

              {profiles.length > 0 && (
                <>
                  <div className="px-4 pt-2 text-xs text-gray-400">
                    Perfiles
                  </div>
                  {profiles.map((profile) => (
                    <div
                      key={profile.id}
                      className="flex items-center justify-between w-full px-4 py-2 hover:bg-gray-700 transition-colors group"
                    >
                      <button
                        onClick={() => handleSelectProfile(profile)}
                        className={`flex-1 text-left text-sm transition-colors ${
                          selectedProfile?.id === profile.id
                            ? "text-white"
                            : "text-gray-300 hover:text-white"
                        } ${loadingProfileId === profile.id ? "opacity-50" : ""}`}
                        disabled={loadingProfileId !== null}
                      >
                        {profile.name}
                        {selectedProfile?.id === profile.id && (
                          <CheckIcon className="w-4 h-4 text-primary-light inline ml-2" />
                        )}
                      </button>

                      <div className="flex items-center gap-1 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleEditProfile(profile)}
                          className="p-1 text-gray-400 hover:text-blue-400 rounded transition-colors"
                          aria-label={`Editar ${profile.name}`}
                          title="Editar perfil"
                        >
                          <EditIcon className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteProfile(profile)}
                          disabled={isDeletingProfile === profile.id}
                          className="p-1 text-gray-400 hover:text-red-400 rounded transition-colors disabled:opacity-50"
                          aria-label={`Eliminar ${profile.name}`}
                          title="Eliminar perfil"
                        >
                          <DeleteIcon className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  <hr className="border-gray-700" />
                </>
              )}

              <button
                type="button"
                onClick={() => {
                  setIsMenuOpen(false);
                  setIsProfileModalOpen(true);
                }}
                className={menuItemClass}
              >
                <AddIcon
                  aria-hidden="true"
                  fontSize="small"
                  className="text-gray-400"
                />
                Crear perfil
              </button>

              <hr className="border-gray-700" />

              <a href={SUITE_ACCOUNT_URL} className={menuItemClass}>
                <PersonOutlineIcon
                  aria-hidden="true"
                  fontSize="small"
                  className="text-gray-400"
                />
                <span className="flex-1">
                  Mi cuenta
                  <span className="block text-gray-400">Suite Auth</span>
                </span>
                <OpenInNewIcon
                  aria-hidden="true"
                  className="text-gray-400 w-4 h-4"
                />
              </a>

              <Link
                to={routePaths[AppRoutes.PROFILE]}
                className={menuItemClass}
                onClick={() => setIsMenuOpen(false)}
              >
                <SettingsIcon
                  aria-hidden="true"
                  fontSize="small"
                  className="text-gray-400"
                />
                Configuración
              </Link>

              <hr className="border-gray-700" />

              <button
                type="button"
                onClick={handleLogout}
                disabled={isLeaving}
                className={menuItemClass}
              >
                <LogoutIcon
                  aria-hidden="true"
                  fontSize="small"
                  className="text-gray-400"
                />
                <span>
                  <span aria-live="polite">
                    {isLeaving ? "Cerrando…" : "Cerrar sesión"}
                  </span>
                  <span className="block text-gray-400">
                    Sales de esta app y de Suite Auth
                  </span>
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      {isProfileModalOpen && (
        <ProfileModal
          onClose={() => setIsProfileModalOpen(false)}
          onSuccess={refreshProfiles}
        />
      )}

      {isEditProfileModalOpen && editingProfile && (
        <EditProfileModal
          onClose={() => {
            setIsEditProfileModalOpen(false);
            setEditingProfile(null);
          }}
          onSuccess={refreshProfiles}
          profile={editingProfile}
        />
      )}
    </header>
  );
};
