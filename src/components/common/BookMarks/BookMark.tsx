import { useBookmark } from "@/hooks/useBookmark";
import type { Bookmark } from "@/types";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { useState } from "react";
import { BookmarkModal } from "./BookmarkModal";

const iconButton =
  "w-8 h-9 flex items-center justify-center rounded-lg text-gray-300 hover:text-white hover:bg-neutral transition-colors disabled:opacity-30 disabled:cursor-not-allowed";

const BookmarkIcon = ({ imagen, title }: { imagen: string; title: string }) => {
  const [failed, setFailed] = useState(false);

  return (
    <div className="w-10 h-10 shrink-0 flex items-center justify-center">
      {imagen && !failed ? (
        <img
          src={imagen}
          alt=""
          className="w-9 h-9 object-contain"
          onError={() => setFailed(true)}
        />
      ) : (
        <span
          aria-hidden="true"
          className="w-9 h-9 flex items-center justify-center rounded-lg bg-neutral text-gray-300 font-semibold"
        >
          {title.charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
};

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

  const isEmpty = bookmarks.length === 0;

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-4 min-h-10">
        <h1 className="text-xl font-semibold text-white truncate">
          {selectedProfile?.name || "Marcadores"}
        </h1>
        {!isEmpty && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={toggleEditMode}
              aria-pressed={isEditMode}
              className="px-3 h-10 text-sm rounded-lg text-gray-300 hover:text-white hover:bg-neutral-light transition-colors"
            >
              {isEditMode ? "Listo" : "Editar"}
            </button>
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-4 h-10 text-sm font-medium bg-primary hover:bg-primary/80 text-white rounded-lg transition-colors"
            >
              Añadir marcador
            </button>
          </div>
        )}
      </div>

      {isEmpty ? (
        <div className="flex flex-col items-center justify-center gap-4 min-h-32 text-center">
          <p className="text-sm text-gray-300">
            Este perfil no tiene marcadores.
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 h-10 text-sm font-medium bg-primary hover:bg-primary/80 text-white rounded-lg transition-colors"
          >
            Añadir marcador
          </button>
        </div>
      ) : (
        <ul
          aria-busy={isRefreshing || isReordering}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3"
        >
          {bookmarks.map((bookmark: Bookmark, index: number) => (
            <li
              key={bookmark.id}
              className="group relative flex flex-col items-center h-32 px-1 pt-3 bg-neutral-light rounded-lg hover:bg-neutral-light/70 transition-colors"
            >
              <BookmarkIcon
                key={bookmark.imagen}
                imagen={bookmark.imagen}
                title={bookmark.title}
              />
              {isEditMode ? (
                <p className="mt-2 px-2 w-full text-sm font-medium text-white text-center truncate">
                  {bookmark.title}
                </p>
              ) : (
                <a
                  href={bookmark.link}
                  rel="noopener noreferrer"
                  className="mt-2 px-2 w-full text-sm font-medium text-white text-center truncate rounded-lg after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-primary-light"
                >
                  {bookmark.title}
                </a>
              )}
              <div className="mt-1 h-9 w-full">
                {isEditMode ? (
                  <div className="flex justify-center">
                    <button
                      onClick={() => handleMoveUp(index)}
                      disabled={index === 0 || isReordering}
                      className={iconButton}
                      aria-label={`Mover antes ${bookmark.title}`}
                      title="Mover antes"
                    >
                      <ArrowBackIcon fontSize="small" />
                    </button>
                    <button
                      onClick={() => handleMoveDown(index)}
                      disabled={index === bookmarks.length - 1 || isReordering}
                      className={iconButton}
                      aria-label={`Mover después ${bookmark.title}`}
                      title="Mover después"
                    >
                      <ArrowForwardIcon fontSize="small" />
                    </button>
                    <button
                      onClick={() => handleEditBookmark(bookmark)}
                      className={iconButton}
                      aria-label={`Editar ${bookmark.title}`}
                      title="Editar"
                    >
                      <EditIcon fontSize="small" />
                    </button>
                    <button
                      onClick={() => handleDeleteBookmark(bookmark.id)}
                      disabled={isDeleting === bookmark.id}
                      className={`${iconButton} hover:text-red-400`}
                      aria-label={`Eliminar ${bookmark.title}`}
                      title="Eliminar"
                    >
                      <DeleteIcon fontSize="small" />
                    </button>
                  </div>
                ) : (
                  <p className="px-2 text-xs text-gray-400 truncate text-center">
                    {bookmark.link.replace(/^https?:\/\//, "").split("/")[0]}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {isModalOpen && (
        <BookmarkModal
          onClose={() => setIsModalOpen(false)}
          onSuccess={refreshProfile}
          profileId={selectedProfile?.id}
          mode="create"
        />
      )}

      {isEditModalOpen && editingBookmark && (
        <BookmarkModal
          onClose={() => {
            setIsEditModalOpen(false);
            setEditingBookmark(null);
          }}
          onSuccess={refreshProfile}
          profileId={selectedProfile?.id}
          mode="edit"
          bookmarkData={editingBookmark}
        />
      )}
    </div>
  );
};
