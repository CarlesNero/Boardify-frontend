import { useBookmark } from "@/hooks/useBookmark";
import type { Bookmark } from "@/types";
import AddIcon from "@mui/icons-material/Add";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import CloseIcon from "@mui/icons-material/Close";
import EditIcon from "@mui/icons-material/Edit";
import { CircularProgress } from "@mui/material";
import { BookmarkModal } from "./BookmarkModal";

export const BookMarks = () => {
  const {
    isRefreshing,
    isReordering,
    bookmarks,
    selectedProfile,
    isModalOpen,
    setIsModalOpen,
    refreshProfile,
    toggleEditMode,
    isEditMode,
    handleMoveUp,
    handleMoveDown,
    handleDeleteBookmark,
    handleEditBookmark,
    isDeleting,
    isEditModalOpen,
    setIsEditModalOpen,
    setEditingBookmark,
    editingBookmark,
  } = useBookmark();

  if (isRefreshing || isReordering) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[200px]">
        <CircularProgress size={32} className="text-primary" />
        <p className="text-sm text-gray-400 mt-3">
          {isReordering ? "Guardando orden..." : "Cargando bookmarks..."}
        </p>
      </div>
    );
  }

  if (!bookmarks || bookmarks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[200px] text-gray-400">
        <p className="text-4xl mb-3">📭</p>
        <p className="text-sm">No tienes bookmarks en este perfil</p>
        <p className="text-xs mt-1">
          Perfil:{" "}
          <span className="text-primary">
            {selectedProfile?.name || "general"}
          </span>
        </p>
        <button
          onClick={() => setIsModalOpen(true)}
          className="mt-4 px-4 py-2 text-sm bg-primary/20 hover:bg-primary/30 text-primary rounded-lg transition-colors flex items-center gap-2"
        >
          <AddIcon className="w-4 h-4" />
          Agregar bookmark
        </button>

        <BookmarkModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={refreshProfile}
          profileId={selectedProfile?.id}
          mode="create"
        />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-medium text-gray-400">
            Perfil:{" "}
            <span className="text-primary font-semibold">
              {selectedProfile?.name}
            </span>
          </h3>
          <span className="text-xs text-gray-500">
            {bookmarks.length} bookmarks
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleEditMode}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg transition-colors ${
              isEditMode
                ? "bg-primary/30 text-primary border border-primary/50"
                : "bg-neutral/50 text-gray-400 hover:text-white hover:bg-neutral/70 border border-transparent"
            }`}
          >
            <EditIcon className="w-4 h-4" />
            Edit panel
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-primary/20 hover:bg-primary/30 text-primary rounded-lg transition-colors"
          >
            <AddIcon className="w-4 h-4" />
            Add
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {bookmarks.map((bookmark: Bookmark, index: number) => (
          <div
            key={bookmark.id}
            className={`group relative flex flex-col items-center p-3 bg-neutral/30 rounded-lg border transition-all duration-200 ${
              isEditMode
                ? "border-primary/50 hover:border-primary hover:bg-primary-transparent"
                : "border-primary-transparent hover:border-primary hover:bg-primary-transparent"
            } ${isEditMode ? "hover:scale-105" : "hover:scale-105"}`}
          >
            <div
              className={`absolute -top-2 -right-2 flex gap-1 transition-all duration-200 ${
                isEditMode ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            >
              <button
                onClick={() => handleMoveUp(index)}
                disabled={index === 0}
                className="w-6 h-6 flex items-center justify-center bg-gray-500 hover:bg-gray-600 rounded-full text-white text-xs transition-all duration-200 shadow-lg disabled:opacity-30 disabled:cursor-not-allowed"
                title="Mover arriba"
              >
                <ArrowUpwardIcon className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => handleMoveDown(index)}
                disabled={index === bookmarks.length - 1}
                className="w-6 h-6 flex items-center justify-center bg-gray-500 hover:bg-gray-600 rounded-full text-white text-xs transition-all duration-200 shadow-lg disabled:opacity-30 disabled:cursor-not-allowed"
                title="Mover abajo"
              >
                <ArrowDownwardIcon className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => handleEditBookmark(bookmark)}
                className="w-6 h-6 flex items-center justify-center bg-blue-500 hover:bg-blue-600 rounded-full text-white text-xs transition-all duration-200 shadow-lg hover:shadow-blue-500/50"
                title="Editar bookmark"
              >
                <EditIcon className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => handleDeleteBookmark(bookmark.id)}
                disabled={isDeleting === bookmark.id}
                className="w-6 h-6 flex items-center justify-center bg-red-500 hover:bg-red-600 rounded-full text-white text-xs transition-all duration-200 shadow-lg hover:shadow-red-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                title="Eliminar bookmark"
              >
                {isDeleting === bookmark.id ? (
                  <CircularProgress size={14} color="inherit" />
                ) : (
                  <CloseIcon className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            {isEditMode ? (
              <div className="flex flex-col items-center w-full cursor-default">
                <div className="w-10 h-10 mb-1.5 flex items-center justify-center">
                  {bookmark.imagen ? (
                    <img
                      src={bookmark.imagen}
                      alt={bookmark.title}
                      className="w-8 h-8 rounded-lg object-contain opacity-75"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                        const parent = (e.target as HTMLImageElement)
                          .parentElement;
                        if (parent) {
                          const placeholder = document.createElement("span");
                          placeholder.className = "text-2xl";
                          placeholder.textContent = "🔗";
                          parent.appendChild(placeholder);
                        }
                      }}
                    />
                  ) : (
                    <span className="text-2xl">🔗</span>
                  )}
                </div>

                <p className="text-xs font-medium text-white text-center truncate w-full opacity-75">
                  {bookmark.title}
                </p>

                <p className="text-[10px] text-gray-500 truncate w-full text-center">
                  {bookmark.link.replace(/^https?:\/\//, "").split("/")[0]}
                </p>

                <span className="text-[8px] text-primary mt-1">
                  🔒 editando
                </span>
              </div>
            ) : (
              <a
                href={bookmark.link}
                rel="noopener noreferrer"
                className="flex flex-col items-center w-full"
              >
                <div className="w-10 h-10 mb-1.5 flex items-center justify-center">
                  {bookmark.imagen ? (
                    <img
                      src={bookmark.imagen}
                      alt={bookmark.title}
                      className="w-8 h-8 rounded-lg object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                        const parent = (e.target as HTMLImageElement)
                          .parentElement;
                        if (parent) {
                          const placeholder = document.createElement("span");
                          placeholder.className = "text-2xl";
                          placeholder.textContent = "🔗";
                          parent.appendChild(placeholder);
                        }
                      }}
                    />
                  ) : (
                    <span className="text-2xl">🔗</span>
                  )}
                </div>

                <p className="text-xs font-medium text-white group-hover:text-primary transition-colors text-center truncate w-full">
                  {bookmark.title}
                </p>

                <p className="text-[10px] text-gray-500 truncate w-full text-center">
                  {bookmark.link.replace(/^https?:\/\//, "").split("/")[0]}
                </p>
              </a>
            )}

            {isEditMode && (
              <div className="absolute -bottom-1 -left-1 text-[8px] text-gray-500">
                #{index + 1}
              </div>
            )}
          </div>
        ))}
      </div>

      <BookmarkModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={refreshProfile}
        profileId={selectedProfile?.id}
        mode="create"
      />

      <BookmarkModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingBookmark(null);
        }}
        onSuccess={refreshProfile}
        profileId={selectedProfile?.id}
        mode="edit"
        bookmarkData={editingBookmark || undefined}
      />
    </div>
  );
};
