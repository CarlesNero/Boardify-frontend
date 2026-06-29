// src/components/layout/Header/Header.tsx
import { useState, useRef, useEffect } from "react";
import TerminalIcon from "@mui/icons-material/Terminal";
import CompareArrowsIcon from "@mui/icons-material/CompareArrows";
import PersonIcon from "@mui/icons-material/Person";
import LogoutIcon from "@mui/icons-material/Logout";
import SettingsIcon from "@mui/icons-material/Settings";
import CheckIcon from "@mui/icons-material/Check";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import MoreVertIcon from "@mui/icons-material/MoreVert";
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
  const [actionMenuProfile, setActionMenuProfile] = useState<number | null>(
    null,
  );
  const menuRef = useRef<HTMLDivElement>(null);
  const actionMenuRef = useRef<HTMLDivElement>(null);

  // Cerrar menús al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
      if (
        actionMenuRef.current &&
        !actionMenuRef.current.contains(event.target as Node)
      ) {
        setActionMenuProfile(null);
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

  // ✅ Seleccionar un perfil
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

  // ✅ Abrir modal para editar perfil
  const handleEditProfile = (profile: Profile) => {
    setEditingProfile(profile);
    setIsEditProfileModalOpen(true);
    setIsMenuOpen(false);
    setActionMenuProfile(null);
  };

  // ✅ Eliminar un perfil
  const handleDeleteProfile = async (profile: Profile) => {
    if (selectedProfile?.id === profile.id) {
      alert(
        "No puedes eliminar el perfil que está activo. Cambia a otro perfil primero.",
      );
      setActionMenuProfile(null);
      return;
    }

    if (
      !confirm(
        `¿Estás seguro de que quieres eliminar el perfil "${profile.name}"? Esto también eliminará todos sus bookmarks.`,
      )
    ) {
      setActionMenuProfile(null);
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
      alert("Error al eliminar el perfil");
    } finally {
      setIsDeletingProfile(null);
      setActionMenuProfile(null);
    }
  };

  // ✅ Refrescar perfiles después de crear/editar/eliminar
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

  const profiles = user?.profiles || [];

  return (
    <header className="flex items-center justify-between px-4 py-3 text-white max-w-7xl mx-auto">
      <div className="flex items-center gap-2">
        <div className="flex items-center space-x-2">
          <TerminalIcon />
          <Link to="/" className="text-xl font-bold mb-0.5">
            Boardify
          </Link>
        </div>
        <div className="w-0.5 h-4 bg-gray-600" />

        {/* NAV con perfiles - visible en desktop */}
        <nav className="hidden md:flex">
          <ul className="flex space-x-4">
            {profiles.map((profile) => (
              <li key={profile.id}>
                <button
                  onClick={() => handleSelectProfile(profile)}
                  className={`nav-link text-sm transition-all duration-200 ${
                    selectedProfile?.id === profile.id
                      ? "text-primary font-semibold"
                      : "text-gray-300 hover:text-white"
                  } ${loadingProfileId === profile.id ? "opacity-70" : ""}`}
                  disabled={loadingProfileId !== null}
                >
                  {profile.name}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="flex items-center gap-4">
        <Link to="/login" className="nav-link">
          <Button theme="outline" form="circle" size="xs">
            <CompareArrowsIcon />
          </Button>
        </Link>

        {/* Menú de usuario */}
        <div className="relative" ref={menuRef}>
          <div
            onClick={toggleMenu}
            className="cursor-pointer nav-link focus:outline-none"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggleMenu();
              }
            }}
          >
            <Button theme="outline" form="circle" size="xs">
              <PersonIcon />
            </Button>
          </div>

          {isMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setIsMenuOpen(false)}
              />

              <div className="absolute right-0 mt-2 w-64 bg-gray-800 rounded-lg shadow-lg py-1 z-20 border border-gray-700 max-h-[80vh] overflow-y-auto">
                {isAuthenticated ? (
                  <>
                    {/* Info del usuario */}
                    <div className="px-4 py-2 border-b border-gray-700 sticky top-0 bg-gray-800">
                      <p className="text-sm font-medium text-white">
                        {user?.user || user?.email}
                      </p>
                      <p className="text-xs text-gray-400 truncate">
                        {user?.email}
                      </p>
                    </div>

                    {/* Lista de perfiles con opciones */}
                    {profiles.length > 0 && (
                      <>
                        <div className="px-4 py-1 text-xs text-gray-500 border-b border-gray-700">
                          Mis perfiles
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
                                  ? "text-primary font-semibold"
                                  : "text-gray-300 hover:text-white"
                              } ${loadingProfileId === profile.id ? "opacity-50" : ""}`}
                              disabled={loadingProfileId !== null}
                            >
                              {profile.name}
                              {selectedProfile?.id === profile.id && (
                                <CheckIcon className="w-4 h-4 text-primary inline ml-2" />
                              )}
                            </button>

                            {/* ✅ Botones de acción - visibles siempre en móvil, hover en desktop */}
                            <div className="flex items-center gap-1 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={() => handleEditProfile(profile)}
                                className="p-1 text-gray-400 hover:text-blue-400 rounded transition-colors"
                                title="Editar perfil"
                              >
                                <EditIcon className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteProfile(profile)}
                                disabled={isDeletingProfile === profile.id}
                                className="p-1 text-gray-400 hover:text-red-400 rounded transition-colors disabled:opacity-50"
                                title="Eliminar perfil"
                              >
                                {isDeletingProfile === profile.id ? (
                                  <span className="w-3.5 h-3.5 border-2 border-red-400 border-t-transparent rounded-full animate-spin inline-block" />
                                ) : (
                                  <DeleteIcon className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </div>
                        ))}
                        <hr className="border-gray-700" />
                      </>
                    )}

                    {/* ✅ Opción para crear nuevo perfil */}
                    <button
                      onClick={() => {
                        setIsMenuOpen(false);
                        setIsProfileModalOpen(true);
                      }}
                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-primary hover:bg-primary/10 transition-colors"
                    >
                      <AddIcon className="w-4 h-4" />
                      Crear nuevo perfil
                    </button>

                    <hr className="border-gray-700" />

                    {/* Configuración */}
                    <Link
                      to="/profile"
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <SettingsIcon className="w-4 h-4" />
                      Configuración
                    </Link>

                    <hr className="border-gray-700" />

                    {/* Logout */}
                    <button
                      onClick={() => {
                        setIsMenuOpen(false);
                        handleLogout();
                      }}
                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
                    >
                      <LogoutIcon className="w-4 h-4" />
                      Cerrar Sesión
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to={routePaths[AppRoutes.LOGIN]}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <PersonIcon className="w-4 h-4" />
                      Iniciar Sesión
                    </Link>
                    <Link
                      to={routePaths[AppRoutes.REGISTER]}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <PersonIcon className="w-4 h-4" />
                      Registrarse
                    </Link>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ✅ Modal para crear perfil */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        onSuccess={refreshProfiles}
      />

      {/* ✅ Modal para editar perfil */}
      <EditProfileModal
        isOpen={isEditProfileModalOpen}
        onClose={() => {
          setIsEditProfileModalOpen(false);
          setEditingProfile(null);
        }}
        onSuccess={refreshProfiles}
        profile={editingProfile}
      />
    </header>
  );
};
