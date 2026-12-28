import { useState } from "react";
import { getApiErrorMessage } from "@/api/errors";
import { profileService } from "@/api/profileService";
import CloseIcon from "@mui/icons-material/Close";
import type { Profile } from "@/types";

interface EditProfileModalProps {
  onClose: () => void;
  onSuccess: () => void;
  profile: Profile;
}

export const EditProfileModal = ({
  onClose,
  onSuccess,
  profile,
}: EditProfileModalProps) => {
  const [name, setName] = useState(profile.name);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      await profileService.updateProfile(profile.id, { name });
      onSuccess();
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, "No se ha podido guardar el perfil"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Editar perfil"
        className="relative bg-neutral-light rounded-xl w-full max-w-md p-6"
      >
        <button
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute top-3 right-3 p-1 text-gray-400 hover:text-white rounded-lg hover:bg-neutral/50 transition-colors"
        >
          <CloseIcon className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-bold text-white mb-4">Editar perfil</h2>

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
              htmlFor="profile-name"
              className="block text-sm font-medium text-gray-300 mb-1.5"
            >
              Nombre
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={isLoading}
              className="w-full px-4 py-2.5 bg-neutral/50 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50"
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
              {isLoading ? "Guardando…" : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
