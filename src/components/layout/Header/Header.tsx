import { useState, useRef, useEffect, useMemo } from "react";
import TerminalIcon from "@mui/icons-material/Terminal";
import PersonIcon from "@mui/icons-material/Person";
import CheckIcon from "@mui/icons-material/Check";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { Button } from "../../common";
import { Link, useNavigate } from "react-router-dom";
import { AppRoutes, routePaths } from "@/config/router/routePaths";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout, setSelectedProfile, setUser } from "@/store/slices/authSlice";
import type { Profile } from "@/types";
import authService from "@/api/authService";
import { profileService } from "@/api/profileService";
import { ProfileModal, EditProfileModal } from "@/components/common";

export const Header = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user, isAuthenticated, selectedProfile } = useAppSelector(
    (state) => state.auth,
  );
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);
  const [loadingProfileId, setLoadingProfileId] = useState<number | null>(null);
  const [isDeletingProfile, setIsDeletingProfile] = useState<number | null>(
    null,
  );

  const menuRef = useRef<HTMLDivElement>(null);

  const profiles = useMemo(
    () =>
      [...(user?.profiles || [])].sort(
        (a, b) => (a.position || 0) - (b.position || 0),
      ),
    [user?.profiles],
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    localStorage.removeItem("selectedProfile");
    dispatch(logout());
    navigate(routePaths[AppRoutes.LOGIN]);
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
          <Button
            theme="outline"
            form="circle"
            size="xs"
            onClick={toggleMenu}
            aria-label="Cuenta"
            aria-expanded={isMenuOpen}
          >
            <PersonIcon />
          </Button>

          {isMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setIsMenuOpen(false)}
              />

              <div className="absolute right-0 mt-2 w-64 bg-gray-800 rounded-lg shadow-lg py-1 z-20 border border-gray-700 max-h-[80vh] overflow-y-auto">
                {isAuthenticated ? (
                  <>
                    <div className="px-4 py-2 border-b border-gray-700 sticky top-0 bg-gray-800">
                      {user?.user && (
                        <p className="text-sm font-medium text-white truncate">
                          {user.user}
                        </p>
                      )}
                      <p className="text-xs text-gray-400 truncate">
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
                      onClick={() => {
                        setIsMenuOpen(false);
                        setIsProfileModalOpen(true);
                      }}
                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                    >
                      Crear perfil
                    </button>

                    <hr className="border-gray-700" />

                    <Link
                      to="/profile"
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Configuración
                    </Link>

                    <hr className="border-gray-700" />

                    <button
                      onClick={() => {
                        setIsMenuOpen(false);
                        handleLogout();
                      }}
                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-400 hover:bg-gray-700 hover:text-red-300 transition-colors"
                    >
                      Cerrar sesión
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to={routePaths[AppRoutes.LOGIN]}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Iniciar sesión
                    </Link>
                    <Link
                      to={routePaths[AppRoutes.REGISTER]}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Crear cuenta
                    </Link>
                  </>
                )}
              </div>
            </>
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
