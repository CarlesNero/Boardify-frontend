// src/components/common/BookMarks/BookmarkModal.tsx
import { useState, useEffect } from "react";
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
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // ✅ Cargar datos del bookmark al editar
  useEffect(() => {
    if (mode === "edit" && bookmarkData) {
      setFormData({
        title: bookmarkData.title,
        link: bookmarkData.link,
        imagen: bookmarkData.imagen || "",
      });
    } else {
      setFormData({ title: "", link: "", imagen: "" });
    }
  }, [mode, bookmarkData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      // Validar URL
      try {
        new URL(formData.link);
      } catch {
        setError("La URL no es válida");
        setIsLoading(false);
        return;
      }

      // Si no hay imagen, usar favicon de Google
      const imagen =
        formData.imagen ||
        `https://www.google.com/s2/favicons?domain=${new URL(formData.link).hostname}`;

      if (mode === "edit" && bookmarkData) {
        // ✅ Editar bookmark existente
        await bookmarkService.updateBookmark(bookmarkData.id, {
          title: formData.title,
          link: formData.link,
          imagen,
        });
      } else {
        // ✅ Crear nuevo bookmark
        const data = {
          title: formData.title,
          link: formData.link,
          imagen,
          profileId: profileId,
        };
        await bookmarkService.createBookmark(data);
      }

      // Limpiar formulario
      setFormData({ title: "", link: "", imagen: "" });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          `Error al ${mode === "edit" ? "actualizar" : "crear"} el bookmark`,
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Auto-completar favicon al perder el foco de la URL
  const handleLinkBlur = async () => {
    if (formData.link && !formData.imagen) {
      try {
        const url = new URL(formData.link);
        const faviconUrl = `https://www.google.com/s2/favicons?domain=${url.hostname}`;
        setFormData((prev) => ({ ...prev, imagen: faviconUrl }));
      } catch {
        // Ignorar errores de URL
      }
    }
  };

  const title = mode === "edit" ? "Editar Bookmark" : "Nuevo Bookmark";
  const submitText = mode === "edit" ? "Actualizar Bookmark" : "Crear Bookmark";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Fondo oscuro con blur */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-neutral-light rounded-xl shadow-2xl w-full max-w-md p-6 border border-primary-transparent animate-fadeInUp">
        {/* Botón cerrar */}
        <button
          onClick={onClose}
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

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Icono (URL de la imagen)
              <span className="text-xs text-gray-500 ml-2">
                (opcional, se autocompleta)
              </span>
            </label>
            <input
              type="url"
              name="imagen"
              value={formData.imagen}
              onChange={handleChange}
              disabled={isLoading}
              className="w-full px-4 py-2.5 bg-neutral/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all disabled:opacity-50"
              placeholder="https://ejemplo.com/favicon.ico"
            />
          </div>

          {/* Previsualización del icono */}
          {formData.imagen && (
            <div className="flex items-center gap-3 p-2 bg-neutral/30 rounded-lg">
              <span className="text-xs text-gray-400">Previsualización:</span>
              <img
                src={formData.imagen}
                alt="Preview"
                className="w-8 h-8 rounded-lg object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            </div>
          )}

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
