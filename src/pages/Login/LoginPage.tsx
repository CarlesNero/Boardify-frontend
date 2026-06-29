// src/pages/Login/LoginPage.tsx
import { useState, type FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useLoginMutation, useGetProfileQuery } from "@/api/authApi";
import { useAppDispatch } from "@/store/hooks";
import { setCredentials } from "@/store/slices/authSlice"; // ✅ Usar setCredentials
import { routePaths, AppRoutes } from "@/config/router/routePaths";
import TerminalIcon from "@mui/icons-material/Terminal";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [login, { isLoading }] = useLoginMutation();

  // ✅ Hook para obtener el perfil
  const { refetch: refetchProfile } = useGetProfileQuery(undefined, {
    skip: true,
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      // 1. Hacer login
      const result = await login({ email, password }).unwrap();

      if (result.access_token) {
        // 2. Obtener el perfil
        const { data: userData } = await refetchProfile();

        if (userData) {
          // 3. Guardar token y usuario juntos usando setCredentials
          dispatch(
            setCredentials({
              token: result.access_token,
              user: userData,
            }),
          );
        }

        // 4. Redirigir al home
        navigate(routePaths[AppRoutes.HOME]);
      }
    } catch (err: any) {
      setError(err.data?.message || "Error al iniciar sesión");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo y título */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <TerminalIcon className="text-4xl text-primary" />
            <h1 className="text-3xl font-bold text-white">Boardify</h1>
          </div>
          <p className="text-gray text-sm">Inicia sesión para continuar</p>
        </div>

        {/* Card del formulario */}
        <div className="bg-neutral-light/50 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-primary-transparent">
          <h2 className="text-2xl font-semibold text-white mb-6 text-center">
            Bienvenido de nuevo
          </h2>

          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
                className="w-full px-4 py-2.5 bg-neutral/50 border border-gray/20 rounded-lg text-white placeholder-gray/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all disabled:opacity-50"
                placeholder="tu@email.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray mb-1.5">
                Contraseña
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
                className="w-full px-4 py-2.5 bg-neutral/50 border border-gray/20 rounded-lg text-white placeholder-gray/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all disabled:opacity-50"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 bg-primary hover:bg-primary/80 text-white font-medium rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-neutral"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg
                    className="animate-spin h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Cargando...
                </span>
              ) : (
                "Iniciar Sesión"
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray">
            ¿No tienes cuenta?{" "}
            <Link
              to={routePaths[AppRoutes.REGISTER]}
              className="text-primary hover:text-primary/80 font-medium transition-colors"
            >
              Regístrate
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
