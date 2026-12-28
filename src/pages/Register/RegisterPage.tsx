import React, { useState, type FormEvent, type ChangeEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAppDispatch } from "@/store/hooks";
import { setCredentials } from "@/store/slices/authSlice";
import authService from "@/api/authService";
import { type RegisterData } from "@/types";
import { getApiErrorMessage } from "@/api/errors";
import TerminalIcon from "@mui/icons-material/Terminal";

interface RegisterFormData extends RegisterData {
  confirmPassword: string;
}

const RegisterPage: React.FC = () => {
  const [formData, setFormData] = useState<RegisterFormData>({
    user: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    if (formData.password !== formData.confirmPassword) {
      setError("Las contraseñas no coinciden");
      setIsLoading(false);
      return;
    }

    try {
      const registerData: RegisterData = {
        user: formData.user,
        email: formData.email,
        password: formData.password,
      };

      const registerResponse = await authService.register(registerData);

      if (registerResponse.access_token) {
        localStorage.setItem("access_token", registerResponse.access_token);

        const userData = await authService.getProfile();

        dispatch(
          setCredentials({
            token: registerResponse.access_token,
            user: userData,
          }),
        );

        navigate("/");
      }
    } catch (err) {
      setError(getApiErrorMessage(err, "No se ha podido crear la cuenta"));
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
            Crear cuenta
          </h2>

          {error && (
            <div
              className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm"
              role="alert"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="user"
                className="block text-sm font-medium text-gray mb-1.5"
              >
                Nombre de usuario
              </label>
              <input
                id="user"
                autoComplete="username"
                type="text"
                name="user"
                value={formData.user}
                onChange={handleChange}
                required
                disabled={isLoading}
                className="w-full px-4 py-2.5 bg-neutral/50 border border-gray/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50"
              />
            </div>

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
                name="email"
                value={formData.email}
                onChange={handleChange}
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
                autoComplete="new-password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                disabled={isLoading}
                className="w-full px-4 py-2.5 bg-neutral/50 border border-gray/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50"
              />
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium text-gray mb-1.5"
              >
                Repite la contraseña
              </label>
              <input
                id="confirmPassword"
                autoComplete="new-password"
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                disabled={isLoading}
                className="w-full px-4 py-2.5 bg-neutral/50 border border-gray/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 bg-primary hover:bg-primary/80 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-neutral mt-2"
            >
              {isLoading ? "Creando la cuenta…" : "Crear cuenta"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray">
            ¿Ya tienes cuenta?{" "}
            <Link
              to="/login"
              className="text-primary-light hover:text-white font-medium transition-colors"
            >
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
