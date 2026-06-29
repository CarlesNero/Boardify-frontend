// src/components/common/BookMarks/BookmarkModal.tsx
import { useState, useEffect, useCallback } from "react";
import { bookmarkService } from "@/api/profileService";
import type { Bookmark } from "@/types";
import CloseIcon from "@mui/icons-material/Close";
import { CircularProgress } from "@mui/material";

interface BookmarkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  profileId?: number;
  mode?: "create" | "edit";
  bookmarkData?: Bookmark;
}

export const BookmarkModal = ({
  isOpen,
  onClose,
  onSuccess,
  profileId,
  mode = "create",
  bookmarkData,
}: BookmarkModalProps) => {
  const [formData, setFormData] = useState({
    title: "",
    link: "",
    imagen: "",
    appName: "",
    useCustomIcon: false,
    customIconUrl: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [iconPreview, setIconPreview] = useState("");
  const [isIconLoading, setIsIconLoading] = useState(false);
  const [iconError, setIconError] = useState(false);
  const [iconCheckAttempts, setIconCheckAttempts] = useState(0);

  // ✅ Resetear estado
  const resetForm = useCallback(() => {
    setFormData({
      title: "",
      link: "",
      imagen: "",
      appName: "",
      useCustomIcon: false,
      customIconUrl: "",
    });
    setError("");
    setIconPreview("");
    setIconError(false);
    setIsIconLoading(false);
    setIsLoading(false);
    setIconCheckAttempts(0);
  }, []);

  // ✅ Cargar datos del bookmark al editar
  useEffect(() => {
    if (isOpen && mode === "edit" && bookmarkData) {
      let appName = "";
      let useCustomIcon = false;
      let customIconUrl = "";

      if (bookmarkData.imagen) {
        if (bookmarkData.imagen.includes("dashboard-icons")) {
          const match = bookmarkData.imagen.match(/\/([^\/]+)\.webp$/);
          if (match) {
            appName = match[1];
          }
        } else {
          useCustomIcon = true;
          customIconUrl = bookmarkData.imagen;
        }
      }

      setFormData({
        title: bookmarkData.title,
        link: bookmarkData.link,
        imagen: bookmarkData.imagen || "",
        appName: appName,
        useCustomIcon: useCustomIcon,
        customIconUrl: customIconUrl,
      });
      setIconPreview(bookmarkData.imagen || "");
      setIconError(false);
      setIconCheckAttempts(0);
    } else if (isOpen && mode === "create") {
      resetForm();
    }
  }, [isOpen, mode, bookmarkData, resetForm]);

  // ✅ Limpiar al cerrar
  useEffect(() => {
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen, resetForm]);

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
      if (!appName) {
        setIconPreview("");
        setIconError(false);
        return;
      }

      const iconUrl = generateIconUrl(appName);
      setIconPreview(iconUrl);
      setIsIconLoading(true);
      setIconError(false);
      setIconCheckAttempts((prev) => prev + 1);

      try {
        // Intentar cargar el icono
        const exists = await checkIconExists(iconUrl);

        if (exists) {
          // ✅ El icono existe, usarlo
          setIconPreview(iconUrl);
          setIconError(false);
        } else {
          // ❌ El icono no existe, usar fallback solo si realmente no existe
          // Pero solo después de varios intentos fallidos
          if (iconCheckAttempts > 1) {
            const fallbackUrl = `https://ui-avatars.com/api/?name=${appName.charAt(0).toUpperCase()}&background=4f46e5&color=fff&size=64`;
            setIconPreview(fallbackUrl);
            setIconError(true);
          } else {
            // Mantener la URL original y esperar
            setIconPreview(iconUrl);
            setIconError(false);
          }
        }
      } catch {
        // En caso de error, mantener la URL original
        setIconPreview(iconUrl);
        setIconError(false);
      } finally {
        setIsIconLoading(false);
      }
    },
    [checkIconExists, iconCheckAttempts],
  );

  // ✅ Cuando el usuario cambia el appName
  const handleAppNameChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const newAppName = e.target.value.toLowerCase().trim();
    setFormData((prev) => ({ ...prev, appName: newAppName }));
    setIconCheckAttempts(0);
    await updateIconPreview(newAppName);
  };

  // ✅ Cuando el usuario pega la URL
  const handleLinkBlur = async () => {
    if (formData.link && !formData.appName && !formData.useCustomIcon) {
      const appName = extractAppName(formData.link);
      if (appName) {
        setFormData((prev) => ({ ...prev, appName }));
        setIconCheckAttempts(0);
        await updateIconPreview(appName);
      }
    }
  };

  // ✅ Cuando el usuario cambia la URL personalizada
  const handleCustomIconChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    setFormData((prev) => ({ ...prev, customIconUrl: url }));
    if (url) {
      setIconPreview(url);
      setIconError(false);
      const checkCustomIcon = async () => {
        setIsIconLoading(true);
        const exists = await checkIconExists(url);
        if (!exists) {
          setIconError(true);
        } else {
          setIconError(false);
        }
        setIsIconLoading(false);
      };
      checkCustomIcon();
    } else {
      setIconPreview("");
      setIconError(false);
    }
  };

  // ✅ Cuando el usuario cambia el modo
  const handleModeChange = (useCustom: boolean) => {
    setFormData((prev) => ({
      ...prev,
      useCustomIcon: useCustom,
      customIconUrl: useCustom ? prev.customIconUrl : "",
    }));
    setIconCheckAttempts(0);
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

      resetForm();
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          `Error al ${mode === "edit" ? "actualizar" : "crear"} el bookmark`,
      );
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // ✅ Manejar cierre manual
  const handleClose = () => {
    resetForm();
    onClose();
  };

  // ✅ Si no está abierto, no renderizar nada
  if (!isOpen) return null;

  const title = mode === "edit" ? "Editar Bookmark" : "Nuevo Bookmark";
  const submitText = mode === "edit" ? "Actualizar Bookmark" : "Crear Bookmark";

  // ✅ Determinar si mostrar el estado de error del icono
  const showIconError = iconError && !isIconLoading;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
      />

      <div className="relative bg-neutral-light rounded-xl shadow-2xl w-full max-w-md p-6 border border-primary-transparent animate-fadeInUp max-h-[90vh] overflow-y-auto">
        <button
          onClick={handleClose}
          className="absolute top-3 right-3 p-1 text-gray-400 hover:text-white rounded-lg hover:bg-neutral/50 transition-colors"
        >
          <CloseIcon className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-bold text-white mb-4">{title}</h2>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Título */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Título *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              disabled={isLoading}
              className="w-full px-4 py-2.5 bg-neutral/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all disabled:opacity-50"
              placeholder="Mi sitio favorito"
              autoFocus
            />
          </div>

          {/* URL */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              URL *
            </label>
            <input
              type="url"
              name="link"
              value={formData.link}
              onChange={handleChange}
              onBlur={handleLinkBlur}
              required
              disabled={isLoading}
              className="w-full px-4 py-2.5 bg-neutral/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all disabled:opacity-50"
              placeholder="https://ejemplo.com"
            />
          </div>

          {/* Selector de tipo de icono */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Icono
            </label>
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

            {!formData.useCustomIcon ? (
              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  Nombre de la app (opcional, se autocompleta)
                </label>
                <input
                  type="text"
                  value={formData.appName}
                  onChange={handleAppNameChange}
                  disabled={isLoading}
                  className="w-full px-4 py-2.5 bg-neutral/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all disabled:opacity-50"
                  placeholder="google"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Ejemplo: google, github, youtube, reddit...
                </p>
              </div>
            ) : (
              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  URL del icono personalizado
                </label>
                <input
                  type="url"
                  value={formData.customIconUrl}
                  onChange={handleCustomIconChange}
                  disabled={isLoading}
                  className="w-full px-4 py-2.5 bg-neutral/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all disabled:opacity-50"
                  placeholder="https://ejemplo.com/icono.png"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Puedes usar cualquier URL de imagen (PNG, JPG, SVG, ICO)
                </p>
              </div>
            )}
          </div>

          {/* Previsualización del icono */}
          {(iconPreview || formData.customIconUrl) && (
            <div className="flex items-center gap-3 p-3 bg-neutral/30 rounded-lg">
              <span className="text-xs text-gray-400">Previsualización:</span>
              <div className="w-10 h-10 flex items-center justify-center">
                {isIconLoading ? (
                  <CircularProgress size={24} className="text-primary" />
                ) : showIconError ? (
                  // ✅ Solo mostrar fallback si realmente hay error
                  <div className="w-10 h-10 rounded-lg bg-neutral/50 flex items-center justify-center text-2xl">
                    {formData.appName
                      ? formData.appName.charAt(0).toUpperCase()
                      : "🔗"}
                  </div>
                ) : (
                  <img
                    src={iconPreview || formData.customIconUrl}
                    alt="Preview"
                    className="w-10 h-10 rounded-lg object-contain"
                    onError={() => setIconError(true)}
                    onLoad={() => setIconError(false)}
                  />
                )}
              </div>
              {showIconError && (
                <span className="text-xs text-gray-400">
                  Fallback: {formData.appName?.charAt(0).toUpperCase() || "🔗"}
                </span>
              )}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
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
              {isLoading ? (
                <>
                  <CircularProgress size={20} color="inherit" />
                  {mode === "edit" ? "Actualizando..." : "Creando..."}
                </>
              ) : (
                submitText
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
