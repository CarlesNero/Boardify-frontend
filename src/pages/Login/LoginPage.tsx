// src/pages/Login/LoginPage.tsx
import { useState, type FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAppDispatch } from "@/store/hooks";
import { setCredentials } from "@/store/slices/authSlice";
import { routePaths, AppRoutes } from "@/config/router/routePaths";
import authService from "@/api/authService";
import { getApiErrorMessage } from "@/api/errors";
import TerminalIcon from "@mui/icons-material/Terminal";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const loginResponse = await authService.login({ email, password });

      if (loginResponse.access_token) {
        localStorage.setItem("access_token", loginResponse.access_token);

        const userData = await authService.getProfile();

        dispatch(
          setCredentials({
            token: loginResponse.access_token,
            user: userData,
          }),
        );

        navigate(routePaths[AppRoutes.HOME]);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, "No se ha podido iniciar sesión"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2">
            <TerminalIcon className="text-4xl text-primary" />
            <h1 className="text-3xl font-bold text-white">Boardify</h1>
          </div>
        </div>

        <div className="bg-neutral-light rounded-xl p-6 sm:p-8">
          <h2 className="text-2xl font-semibold text-white mb-6">
            Iniciar sesión
          </h2>

          {error && (
            <div
              className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm"
              role="alert"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray mb-1.5"
              >
                Email
              </label>
              <input
                id="email"
                autoComplete="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
                className="w-full px-4 py-2.5 bg-neutral/50 border border-gray/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray mb-1.5"
              >
                Contraseña
              </label>
              <input
                id="password"
                autoComplete="current-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
                className="w-full px-4 py-2.5 bg-neutral/50 border border-gray/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 bg-primary hover:bg-primary/80 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-neutral"
            >
              {isLoading ? "Entrando…" : "Iniciar sesión"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray">
            ¿No tienes cuenta?{" "}
            <Link
              to={routePaths[AppRoutes.REGISTER]}
              className="text-primary-light hover:text-white font-medium transition-colors"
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
