// src/components/common/ProfileModal/EditProfileModal.tsx
import { useState } from "react";
import { profileService } from "@/api/profileService";
import CloseIcon from "@mui/icons-material/Close";
import { CircularProgress } from "@mui/material";
import type { Profile } from "@/types";

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  profile: Profile | null;
}

export const EditProfileModal = ({
  isOpen,
  onClose,
  onSuccess,
  profile,
}: EditProfileModalProps) => {
  const [name, setName] = useState(profile?.name || "");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen || !profile) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      await profileService.updateProfile(profile.id, { name });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || "Error al actualizar el perfil");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative bg-neutral-light rounded-xl shadow-2xl w-full max-w-md p-6 border border-primary-transparent animate-fadeInUp">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 p-1 text-gray-400 hover:text-white rounded-lg hover:bg-neutral/50 transition-colors"
        >
          <CloseIcon className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-bold text-white mb-4">Editar Perfil</h2>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Nombre del perfil *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={isLoading}
              className="w-full px-4 py-2.5 bg-neutral/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all disabled:opacity-50"
              placeholder="Ej: trabajo, personal, gaming..."
              autoFocus
            />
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
              {isLoading ? (
                <>
                  <CircularProgress size={20} color="inherit" />
                  Actualizando...
                </>
              ) : (
                "Actualizar Perfil"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
