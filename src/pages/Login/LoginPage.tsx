// src/pages/Login/LoginPage.tsx
import { useSearchParams } from "react-router-dom";
import TerminalIcon from "@mui/icons-material/Terminal";
import MailOutlineIcon from "@mui/icons-material/MailOutlined";
import { loginUrl } from "@/api/authService";
import { getLoginError } from "./loginErrors";
import { GoogleIcon } from "./GoogleIcon";

const optionClass =
  "flex items-center justify-center gap-3 w-full min-h-12 py-2 px-4 rounded-lg text-white font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:ring-offset-2 focus-visible:ring-offset-neutral";

const LoginPage = () => {
  const [searchParams] = useSearchParams();
  const error = getLoginError(searchParams.get("error"));

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2 mb-8">
          <TerminalIcon className="text-4xl text-primary" />
          <h1 className="text-3xl font-bold text-white">Boardify</h1>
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

          <div className="space-y-3">
            <a
              href={loginUrl("google")}
              className={`${optionClass} bg-primary hover:bg-primary/80`}
            >
              <span className="grid place-items-center w-7 h-7 rounded-full bg-white">
                <GoogleIcon />
              </span>
              Continuar con Google
            </a>
            <a
              href={loginUrl("local")}
              className={`${optionClass} border border-gray/40 hover:border-gray`}
            >
              <MailOutlineIcon fontSize="small" />
              Entrar con correo y contraseña
            </a>
          </div>

          <p className="mt-6 text-sm text-gray">
            Usas la misma cuenta que en el resto de la suite. La primera vez se
            crea tu cuenta de Boardify con ese correo.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
