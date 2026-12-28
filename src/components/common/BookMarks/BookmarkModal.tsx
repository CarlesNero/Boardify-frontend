import { useState, useCallback, useRef } from "react";
import { getApiErrorMessage } from "@/api/errors";
import { bookmarkService } from "@/api/profileService";
import type { Bookmark } from "@/types";
import CloseIcon from "@mui/icons-material/Close";

interface BookmarkModalProps {
  onClose: () => void;
  onSuccess: () => void;
  profileId?: number;
  mode?: "create" | "edit";
  bookmarkData?: Bookmark;
}

const getInitialForm = (bookmark?: Bookmark) => {
  const imagen = bookmark?.imagen || "";
  const isDashboardIcon = imagen.includes("dashboard-icons");

  return {
    title: bookmark?.title || "",
    link: bookmark?.link || "",
    imagen,
    appName: isDashboardIcon ? imagen.match(/\/([^/]+)\.webp$/)?.[1] || "" : "",
    useCustomIcon: !!imagen && !isDashboardIcon,
    customIconUrl: isDashboardIcon ? "" : imagen,
  };
};

export const BookmarkModal = ({
  onClose,
  onSuccess,
  profileId,
  mode = "create",
  bookmarkData,
}: BookmarkModalProps) => {
  const [formData, setFormData] = useState(() => getInitialForm(bookmarkData));
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [iconPreview, setIconPreview] = useState(bookmarkData?.imagen || "");
  const [isIconLoading, setIsIconLoading] = useState(false);
  const [iconError, setIconError] = useState(false);
  const latestIconUrl = useRef("");

  // ✅ Verificar si un icono existe (con reintentos)
  const checkIconExists = useCallback((url: string): Promise<boolean> => {
    return new Promise((resolve) => {
      if (!url) {
        resolve(false);
        return;
      }

      const img = new Image();
      let resolved = false;

      // Timeout para no esperar demasiado
      const timeoutId = setTimeout(() => {
        if (!resolved) {
          resolved = true;
          resolve(false);
        }
      }, 5000); // 5 segundos máximo

      img.onload = () => {
        if (!resolved) {
          resolved = true;
          clearTimeout(timeoutId);
          resolve(true);
        }
      };

      img.onerror = () => {
        if (!resolved) {
          resolved = true;
          clearTimeout(timeoutId);
          resolve(false);
        }
      };

      img.src = url;
    });
  }, []);

  // ✅ Generar URL del icono
  const generateIconUrl = (appName: string) => {
    if (!appName) return "";
    return `https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/webp/${appName.toLowerCase()}.webp`;
  };

  // ✅ Extraer appName de la URL
  const extractAppName = (url: string) => {
    try {
      const urlObj = new URL(url);
      const hostname = urlObj.hostname;
      const parts = hostname.split(".");
      if (parts.length > 2) {
        const mainPart = parts[parts.length - 2];
        if (mainPart && mainPart.length > 0 && !mainPart.includes("www")) {
          return mainPart;
        }
        return parts[0];
      }
      return parts[0] || "";
    } catch {
      return "";
    }
  };

  // ✅ Verificar y actualizar previsualización del icono (mejorado)
  const updateIconPreview = useCallback(
    async (appName: string) => {
      const iconUrl = generateIconUrl(appName);
      latestIconUrl.current = iconUrl;
      setIconPreview(iconUrl);
      setIconError(false);
      setIsIconLoading(!!iconUrl);
      if (!iconUrl) return;

      const exists = await checkIconExists(iconUrl);
      // Ignorar la respuesta si el nombre ha cambiado mientras cargaba
      if (latestIconUrl.current !== iconUrl) return;
      setIconError(!exists);
      setIsIconLoading(false);
    },
    [checkIconExists],
  );

  // ✅ Cuando el usuario cambia el appName
  const handleAppNameChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const newAppName = e.target.value.toLowerCase().trim();
    setFormData((prev) => ({ ...prev, appName: newAppName }));
    await updateIconPreview(newAppName);
  };

  // ✅ Cuando el usuario pega la URL
  const handleLinkBlur = async () => {
    if (formData.link && !formData.appName && !formData.useCustomIcon) {
      const appName = extractAppName(formData.link);
      if (appName) {
        setFormData((prev) => ({ ...prev, appName }));
        await updateIconPreview(appName);
      }
    }
  };

  // ✅ Cuando el usuario cambia la URL personalizada
  const handleCustomIconChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const url = e.target.value;
    latestIconUrl.current = url;
    setFormData((prev) => ({ ...prev, customIconUrl: url }));
    setIconPreview(url);
    setIconError(false);
    setIsIconLoading(!!url);
    if (!url) return;

    const exists = await checkIconExists(url);
    if (latestIconUrl.current !== url) return;
    setIconError(!exists);
    setIsIconLoading(false);
  };

  // ✅ Cuando el usuario cambia el modo
  const handleModeChange = (useCustom: boolean) => {
    setFormData((prev) => ({
      ...prev,
      useCustomIcon: useCustom,
      customIconUrl: useCustom ? prev.customIconUrl : "",
    }));
    if (!useCustom && formData.appName) {
      updateIconPreview(formData.appName);
    } else if (useCustom && formData.customIconUrl) {
      setIconPreview(formData.customIconUrl);
    } else {
      setIconPreview("");
    }
  };

  // ✅ Guardar
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      try {
        new URL(formData.link);
      } catch {
        setError("La URL no es válida");
        setIsLoading(false);
        return;
      }

      let imagen = "";

      if (formData.useCustomIcon) {
        if (formData.customIconUrl) {
          try {
            new URL(formData.customIconUrl);
            imagen = formData.customIconUrl;
          } catch {
            setError("La URL del icono personalizado no es válida");
            setIsLoading(false);
            return;
          }
        }
      } else {
        if (iconPreview && !iconError) {
          imagen = iconPreview;
        } else if (formData.appName) {
          imagen = generateIconUrl(formData.appName);
        } else {
          const urlObj = new URL(formData.link);
          imagen = `https://www.google.com/s2/favicons?domain=${urlObj.hostname}`;
        }
      }

      if (mode === "edit" && bookmarkData) {
        await bookmarkService.updateBookmark(bookmarkData.id, {
          title: formData.title,
          link: formData.link,
          imagen: imagen || formData.imagen,
        });
      } else {
        await bookmarkService.createBookmark({
          title: formData.title,
          link: formData.link,
          imagen: imagen || "",
          profileId: profileId,
        });
      }

      onSuccess();
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, "No se ha podido guardar el marcador"));
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const title = mode === "edit" ? "Editar marcador" : "Añadir marcador";
  const submitText = mode === "edit" ? "Guardar" : "Añadir";

  // ✅ Determinar si mostrar el estado de error del icono
  const showIconError = iconError && !isIconLoading;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative bg-neutral-light rounded-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto"
      >
        <button
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute top-3 right-3 p-1 text-gray-400 hover:text-white rounded-lg hover:bg-neutral/50 transition-colors"
        >
          <CloseIcon className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-bold text-white mb-4">{title}</h2>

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
              htmlFor="bookmark-title"
              className="block text-sm font-medium text-gray-300 mb-1.5"
            >
              Título
            </label>
            <input
              type="text"
              id="bookmark-title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              disabled={isLoading}
              className="w-full px-4 py-2.5 bg-neutral/50 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50"
              autoFocus
            />
          </div>
          <div>
            <label
              htmlFor="bookmark-link"
              className="block text-sm font-medium text-gray-300 mb-1.5"
            >
              URL
            </label>
            <input
              type="url"
              id="bookmark-link"
              name="link"
              value={formData.link}
              onChange={handleChange}
              onBlur={handleLinkBlur}
              required
              disabled={isLoading}
              className="w-full px-4 py-2.5 bg-neutral/50 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50"
              placeholder="https://"
            />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-300 mb-1.5">Icono</p>
            <div className="flex gap-4 mb-3">
              <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                <input
                  type="radio"
                  checked={!formData.useCustomIcon}
                  onChange={() => handleModeChange(false)}
                  className="accent-primary"
                />
                Automático
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                <input
                  type="radio"
                  checked={formData.useCustomIcon}
                  onChange={() => handleModeChange(true)}
                  className="accent-primary"
                />
                Personalizado
              </label>
            </div>

            <label
              htmlFor="bookmark-icon"
              className="block text-sm text-gray-400 mb-1"
            >
              {formData.useCustomIcon ? "URL de la imagen" : "Nombre de la app"}
            </label>
            <div className="flex items-center gap-3">
              {formData.useCustomIcon ? (
                <input
                  key="custom"
                  id="bookmark-icon"
                  type="url"
                  value={formData.customIconUrl}
                  onChange={handleCustomIconChange}
                  disabled={isLoading}
                  className="min-w-0 flex-1 px-4 py-2.5 bg-neutral/50 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50"
                  placeholder="https://"
                />
              ) : (
                <input
                  key="app"
                  id="bookmark-icon"
                  type="text"
                  value={formData.appName}
                  onChange={handleAppNameChange}
                  disabled={isLoading}
                  className="min-w-0 flex-1 px-4 py-2.5 bg-neutral/50 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50"
                />
              )}
              <div className="w-11 h-11 shrink-0 flex items-center justify-center rounded-lg bg-neutral/50">
                {iconPreview && !showIconError && (
                  <img
                    src={iconPreview}
                    alt="Vista previa del icono"
                    className={`w-9 h-9 object-contain ${isIconLoading ? "opacity-0" : ""}`}
                    onError={() => setIconError(true)}
                    onLoad={() => setIconError(false)}
                  />
                )}
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-1.5" aria-live="polite">
              {showIconError
                ? formData.useCustomIcon
                  ? "No se ha podido cargar la imagen."
                  : "No hay icono con ese nombre."
                : formData.useCustomIcon
                  ? "PNG, JPG, SVG o ICO."
                  : "Se rellena con la URL."}
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 py-2.5 px-4 bg-neutral/50 hover:bg-neutral/70 text-gray-300 font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 py-2.5 px-4 bg-primary hover:bg-primary/80 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? "Guardando…" : submitText}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
