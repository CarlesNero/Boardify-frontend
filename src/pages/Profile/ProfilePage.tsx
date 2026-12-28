import { useProfile } from "@/hooks/useProfile";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";

const ProfilePage = () => {
  const {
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
    saveMessage,
    isSaving,
    setEditingProfileId,
    setEditingProfileName,
    setTheme,
    theme,
  } = useProfile();

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-white mb-6">Configuración</h1>

      <div className="bg-neutral-light rounded-xl p-4 sm:p-6 mb-6">
        <h2 className="text-lg font-semibold text-white mb-4">General</h2>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="theme"
              className="block text-sm font-medium text-gray-300 mb-1.5"
            >
              Tema
            </label>
            <select
              id="theme"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="w-full max-w-xs px-4 py-2.5 bg-neutral/50 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="light">Claro</option>
              <option value="dark">Oscuro</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="location"
              className="block text-sm font-medium text-gray-300 mb-1.5"
            >
              Idioma
            </label>
            <select
              id="location"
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

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleSaveConfig}
              disabled={isSaving}
              className="px-6 py-2.5 bg-primary hover:bg-primary/80 text-white rounded-lg transition-colors disabled:opacity-50"
            >
              Guardar configuración
            </button>
            <p role="status" className="text-sm text-gray-300">
              {isSaving ? "Guardando…" : saveMessage}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-neutral-light rounded-xl p-4 sm:p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Perfiles</h2>

        <ul className="divide-y divide-gray-700">
          {profiles.map((profile) => {
            const visualIndex = profiles.findIndex((p) => p.id === profile.id);

            return (
              <li
                key={profile.id}
                className="flex items-center gap-3 min-h-14 py-2"
              >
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
                    aria-label="Nombre del perfil"
                    className="min-w-0 flex-1 px-3 h-9 bg-neutral/50 border border-gray-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-primary"
                    autoFocus
                  />
                ) : (
                  <span className="min-w-0 flex-1 text-sm text-white truncate">
                    {profile.name}
                    {selectedProfile?.id === profile.id && (
                      <span className="ml-3 text-xs text-gray-400">Activo</span>
                    )}
                  </span>
                )}

                <div className="flex items-center gap-1">
                  {editingProfileId === profile.id ? (
                    <>
                      <button
                        onClick={() =>
                          handleEditProfile(profile.id, editingProfileName)
                        }
                        className="px-3 h-9 text-sm text-white hover:bg-neutral rounded-lg transition-colors"
                      >
                        Guardar
                      </button>
                      <button
                        onClick={() => setEditingProfileId(null)}
                        className="px-3 h-9 text-sm text-gray-300 hover:text-white hover:bg-neutral rounded-lg transition-colors"
                      >
                        Cancelar
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => {
                          setEditingProfileId(profile.id);
                          setEditingProfileName(profile.name);
                        }}
                        className="w-9 h-9 flex items-center justify-center text-gray-300 hover:text-white rounded transition-colors"
                        aria-label={`Editar nombre de ${profile.name}`}
                        title="Editar nombre"
                      >
                        <EditIcon fontSize="small" />
                      </button>

                      <button
                        onClick={() => handleMoveUp(profile.id)}
                        disabled={visualIndex === 0}
                        className="w-9 h-9 flex items-center justify-center text-gray-300 hover:text-white rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                        aria-label={`Mover arriba ${profile.name}`}
                        title="Mover arriba"
                      >
                        <ArrowUpwardIcon fontSize="small" />
                      </button>

                      <button
                        onClick={() => handleMoveDown(profile.id)}
                        disabled={visualIndex === profiles.length - 1}
                        className="w-9 h-9 flex items-center justify-center text-gray-300 hover:text-white rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                        aria-label={`Mover abajo ${profile.name}`}
                        title="Mover abajo"
                      >
                        <ArrowDownwardIcon fontSize="small" />
                      </button>

                      <button
                        onClick={() => handleDeleteProfile(profile.id)}
                        disabled={selectedProfile?.id === profile.id}
                        className="w-9 h-9 flex items-center justify-center text-gray-300 hover:text-red-400 rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                        aria-label={`Eliminar perfil ${profile.name}`}
                        title="Eliminar perfil"
                      >
                        <DeleteIcon fontSize="small" />
                      </button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        {profiles.length === 0 && (
          <div className="text-sm text-gray-300">
            No tienes perfiles. Crea uno desde el menú de la cuenta.
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
