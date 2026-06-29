// src/components/layout/Header/Header.tsx
import { useState, useRef, useEffect } from "react";
import TerminalIcon from "@mui/icons-material/Terminal";
import CompareArrowsIcon from "@mui/icons-material/CompareArrows";
import PersonIcon from "@mui/icons-material/Person";
import LogoutIcon from "@mui/icons-material/Logout";
import SettingsIcon from "@mui/icons-material/Settings";
import CheckIcon from "@mui/icons-material/Check";
import { Button } from "../../common";
import { Link, useNavigate } from "react-router-dom";
import { AppRoutes, routePaths } from "@/config/router/routePaths";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout, setSelectedProfile, setUser } from "@/store/slices/authSlice";
import type { Profile } from "@/types";
import authService from "@/api/authService";

export const Header = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user, isAuthenticated, selectedProfile } = useAppSelector(
    (state) => state.auth,
  );
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [loadingProfileId, setLoadingProfileId] = useState<number | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setIsProfileMenuOpen(false);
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

  const toggleProfileMenu = () => {
    setIsProfileMenuOpen(!isProfileMenuOpen);
  };

  // ✅ Función para seleccionar un perfil con loading sutil
  const handleSelectProfile = async (profile: Profile) => {
    // Si ya está cargando este perfil, ignorar
    if (loadingProfileId === profile.id) return;

    // Si es el mismo perfil, no hacer nada
    if (selectedProfile?.id === profile.id) {
      setIsProfileMenuOpen(false);
      return;
    }

    setLoadingProfileId(profile.id);

    try {
      // ✅ 1. Actualizar visualmente el perfil seleccionado (optimista)
      dispatch(setSelectedProfile(profile));

      // ✅ 2. Recargar los datos en segundo plano
      const updatedUser = await authService.refreshProfile();

      // ✅ 3. Actualizar el estado con los nuevos datos
      dispatch(setUser(updatedUser));

      // ✅ 4. Asegurar que el perfil seleccionado sigue siendo el mismo
      const updatedProfile = updatedUser.profiles?.find(
        (p) => p.id === profile.id,
      );
      if (updatedProfile) {
        dispatch(setSelectedProfile(updatedProfile));
      }

      setIsProfileMenuOpen(false);
    } catch (error) {
      console.error("Error al recargar perfiles:", error);
    } finally {
      setLoadingProfileId(null);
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

        <nav>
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

              <div className="absolute right-0 mt-2 w-48 bg-gray-800 rounded-lg shadow-lg py-1 z-20 border border-gray-700">
                {isAuthenticated ? (
                  <>
                    <div className="px-4 py-2 border-b border-gray-700">
                      <p className="text-sm font-medium text-white">
                        {user?.user || user?.email}
                      </p>
                      <p className="text-xs text-gray-400 truncate">
                        {user?.email}
                      </p>
                      <p className="text-xs text-primary mt-1">
                        Perfil activo:{" "}
                        {selectedProfile?.name ||
                          (profiles.length > 0 && profiles[0]?.name) ||
                          "general"}
                      </p>
                    </div>

                    {profiles.length > 1 && (
                      <>
                        <div className="px-4 py-1 text-xs text-gray-500 border-b border-gray-700">
                          Cambiar perfil
                        </div>
                        {profiles.map((profile) => (
                          <button
                            key={profile.id}
                            onClick={() => {
                              handleSelectProfile(profile);
                              setIsMenuOpen(false);
                            }}
                            className={`flex items-center justify-between w-full px-4 py-2 text-sm transition-colors ${
                              selectedProfile?.id === profile.id
                                ? "text-primary font-semibold bg-primary/5"
                                : "text-gray-300 hover:bg-gray-700 hover:text-white"
                            } ${loadingProfileId === profile.id ? "opacity-50" : ""}`}
                            disabled={loadingProfileId !== null}
                          >
                            <span>{profile.name}</span>
                            <div className="flex items-center gap-2">
                              {selectedProfile?.id === profile.id && (
                                <CheckIcon className="w-4 h-4 text-primary" />
                              )}
                              {loadingProfileId === profile.id && (
                                <span className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                              )}
                            </div>
                          </button>
                        ))}
                        <hr className="border-gray-700" />
                      </>
                    )}

                    <Link
                      to="/profile"
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <SettingsIcon className="w-4 h-4" />
                      Configuración
                    </Link>

                    <hr className="border-gray-700" />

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
    </header>
  );
};
