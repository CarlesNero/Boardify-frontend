// src/components/layout/Header/Header.tsx
import { useState, useRef, useEffect } from "react";
import TerminalIcon from "@mui/icons-material/Terminal";
import CompareArrowsIcon from "@mui/icons-material/CompareArrows";
import PersonIcon from "@mui/icons-material/Person";
import LogoutIcon from "@mui/icons-material/Logout";
import SettingsIcon from "@mui/icons-material/Settings";
import { Button } from "../../common";
import { Link, useNavigate } from "react-router-dom";
import { AppRoutes, routePaths } from "@/config/router/routePaths";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout } from "@/store/slices/authSlice";
import authService from "@/api/authService";

export const Header = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Cerrar menú al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      // ✅ Usar authService para logout
      await authService.logout();
      dispatch(logout());
      navigate(routePaths[AppRoutes.LOGIN]);
    } catch (error) {
      // Si falla, limpiar localmente
      console.error("Error al cerrar sesión:", error);
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      dispatch(logout());
      navigate(routePaths[AppRoutes.LOGIN]);
    }
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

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
            <li>
              <Link to="/" className="nav-link">
                General
              </Link>
            </li>
            <li>
              <Link to="/" className="nav-link">
                Games
              </Link>
            </li>
            <li>
              <Link to="/" className="nav-link">
                Media
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="flex items-center gap-4">
        <Link to="/login" className="nav-link">
          <Button theme="outline" form="circle" size="xs">
            <CompareArrowsIcon />
          </Button>
        </Link>

        {/* Contenedor del menú */}
        <div className="relative" ref={menuRef}>
          {/* Botón del menú */}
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

          {/* Menú desplegable */}
          {isMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setIsMenuOpen(false)}
              />

              <div className="absolute right-0 mt-2 w-48 bg-gray-800 rounded-lg shadow-lg py-1 z-20 border border-gray-700">
                {isAuthenticated ? (
                  <>
                    {/* Info del usuario */}
                    <div className="px-4 py-2 border-b border-gray-700">
                      <p className="text-sm font-medium text-white">
                        {user?.user || user?.email}
                      </p>
                      <p className="text-xs text-gray-400 truncate">
                        {user?.email}
                      </p>
                    </div>

                    <Link
                      to="/profile"
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <SettingsIcon className="w-4 h-4" />
                      Configuración
                    </Link>

                    <hr className="border-gray-700" />

                    {/* Botón de logout */}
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
