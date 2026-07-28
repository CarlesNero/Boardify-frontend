import { useProfile } from "@/hooks/useProfile";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { CircularProgress } from "@mui/material";

const ProfilePage = () => {
  const {
    user,
    editingProfileId,
    editingProfileName,
    location,
    selectedProfile,
    profiles,
    setLocation,
    handleDeleteProfile,
    handleEditProfile,
    handleMoveDown,
    handleMoveUp,
    handleSaveConfig,
    isLoading,
    isSaving,
    setEditingProfileId,
    setEditingProfileName,
    setTheme,
    theme,
  } = useProfile();

  if (isLoading && !user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <CircularProgress className="text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold text-white mb-6">Configuración</h1>

      <div className="bg-neutral-light rounded-xl p-6 border border-primary-transparent mb-6">
        <h2 className="text-lg font-semibold text-white mb-4">
          Configuración general
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Tema
            </label>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="w-full max-w-xs px-4 py-2.5 bg-neutral/50 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="light">Claro</option>
              <option value="dark">Oscuro</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Localización
            </label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full max-w-xs px-4 py-2.5 bg-neutral/50 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="es">Español</option>
              <option value="en">English</option>
              <option value="fr">Français</option>
              <option value="de">Deutsch</option>
            </select>
          </div>

          <button
            onClick={handleSaveConfig}
            disabled={isSaving}
            className="px-6 py-2.5 bg-primary hover:bg-primary/80 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {isSaving ? (
              <>
                <CircularProgress size={20} color="inherit" />
                Guardando...
              </>
            ) : (
              "Guardar configuración"
            )}
          </button>
        </div>
      </div>

      <div className="bg-neutral-light rounded-xl p-6 border border-primary-transparent">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Mis perfiles</h2>
          <span className="text-xs text-gray-500">
            {profiles.length} perfiles
          </span>
        </div>

        <div className="space-y-2">
          {profiles.map((profile) => {
            const visualIndex = profiles.findIndex((p) => p.id === profile.id);

            return (
              <div
                key={profile.id}
                className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                  selectedProfile?.id === profile.id
                    ? "border-primary bg-primary/10"
                    : "border-gray-700 hover:border-gray-600"
                }`}
              >
                {selectedProfile?.id === profile.id && (
                  <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                )}

                <span className="text-xs text-gray-500 w-6 text-right">
                  #{visualIndex + 1}
                </span>

                {editingProfileId === profile.id ? (
                  <input
                    type="text"
                    value={editingProfileName}
                    onChange={(e) => setEditingProfileName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleEditProfile(profile.id, editingProfileName);
                      }
                      if (e.key === "Escape") {
                        setEditingProfileId(null);
                      }
                    }}
                    className="flex-1 px-3 py-1 bg-neutral/50 border border-gray-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-primary"
                    autoFocus
                  />
                ) : (
                  <span
                    className={`flex-1 text-sm ${
                      selectedProfile?.id === profile.id
                        ? "text-primary font-medium"
                        : "text-gray-300"
                    }`}
                  >
                    {profile.name}
                  </span>
                )}

                <div className="flex items-center gap-1">
                  {editingProfileId === profile.id ? (
                    <>
                      <button
                        onClick={() =>
                          handleEditProfile(profile.id, editingProfileName)
                        }
                        className="p-1 text-green-400 hover:bg-green-500/10 rounded transition-colors"
                      >
                        ✓
                      </button>
                      <button
                        onClick={() => setEditingProfileId(null)}
                        className="p-1 text-gray-400 hover:bg-gray-500/10 rounded transition-colors"
                      >
                        ✕
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => {
                          setEditingProfileId(profile.id);
                          setEditingProfileName(profile.name);
                        }}
                        className="p-1 text-gray-400 hover:text-blue-400 rounded transition-colors"
                        title="Editar nombre"
                      >
                        <EditIcon className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleMoveUp(profile.id)}
                        disabled={visualIndex === 0}
                        className="p-1 text-gray-400 hover:text-white rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Mover arriba"
                      >
                        <ArrowUpwardIcon className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleMoveDown(profile.id)}
                        disabled={visualIndex === profiles.length - 1}
                        className="p-1 text-gray-400 hover:text-white rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Mover abajo"
                      >
                        <ArrowDownwardIcon className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDeleteProfile(profile.id)}
                        disabled={selectedProfile?.id === profile.id}
                        className="p-1 text-gray-400 hover:text-red-400 rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Eliminar perfil"
                      >
                        <DeleteIcon className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}

          {profiles.length === 0 && (
            <div className="text-center text-gray-400 py-4">
              No tienes perfiles. Crea uno desde el menú principal.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
