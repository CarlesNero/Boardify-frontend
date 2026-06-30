// src/components/common/BookMarks/BookMark.tsx
import { useState, useMemo } from "react";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { setSelectedProfile } from "@/store/slices/authSlice";
import { bookmarkService } from "@/api/profileService";
import type { Bookmark } from "@/types";
import { BookmarkModal } from "./BookmarkModal";
import EditIcon from "@mui/icons-material/Edit";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import { CircularProgress } from "@mui/material";

export const BookMarks = () => {
  const dispatch = useAppDispatch();
  const { selectedProfile } = useAppSelector((state) => state.auth);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingBookmark, setEditingBookmark] = useState<Bookmark | null>(null);
  const [isDeleting, setIsDeleting] = useState<number | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isReordering, setIsReordering] = useState(false);

  // ✅ Ordenar los bookmarks por posición al mostrarlos
  const bookmarks = useMemo(() => {
    const items = selectedProfile?.bookmarks || [];
    // Ordenar por posición (ascendente)
    return [...items].sort((a, b) => (a.position || 0) - (b.position || 0));
  }, [selectedProfile?.bookmarks]);

  // ✅ Mover bookmark hacia arriba
  const handleMoveUp = async (index: number) => {
    if (index === 0) return;
    setIsReordering(true);
    try {
      const newBookmarks = [...bookmarks];
      [newBookmarks[index], newBookmarks[index - 1]] = [
        newBookmarks[index - 1],
        newBookmarks[index],
      ];
      await saveBookmarkOrder(newBookmarks);
    } finally {
      setIsReordering(false);
    }
  };

  // ✅ Mover bookmark hacia abajo
  const handleMoveDown = async (index: number) => {
    if (index === bookmarks.length - 1) return;
    setIsReordering(true);
    try {
      const newBookmarks = [...bookmarks];
      [newBookmarks[index], newBookmarks[index + 1]] = [
        newBookmarks[index + 1],
        newBookmarks[index],
      ];
      await saveBookmarkOrder(newBookmarks);
    } finally {
      setIsReordering(false);
    }
  };

  // ✅ Guardar el orden de los bookmarks - MEJORADO
  const saveBookmarkOrder = async (newBookmarks: Bookmark[]) => {
    try {
      const bookmarkIds = newBookmarks.map((b) => b.id);

      // 1. Actualizar visualmente primero (optimista)
      const updatedProfile = {
        ...selectedProfile!,
        bookmarks: newBookmarks,
      };
      dispatch(setSelectedProfile(updatedProfile));

      // 2. Enviar al backend
      await bookmarkService.reorderBookmarks(selectedProfile!.id, bookmarkIds);

      // 3. Refrescar para asegurar que los datos están sincronizados
      await refreshProfile();
    } catch (error) {
      console.error("Error al reordenar bookmarks:", error);
      alert("Error al reordenar bookmarks");
      // Revertir al estado anterior
      await refreshProfile();
    }
  };

  // ✅ Eliminar un bookmark
  const handleDeleteBookmark = async (id: number) => {
    if (!confirm("¿Estás seguro de que quieres eliminar este bookmark?"))
      return;

    setIsDeleting(id);
    try {
      await bookmarkService.deleteBookmark(id);
      await refreshProfile();
    } catch (error) {
      console.error("Error al eliminar bookmark:", error);
      alert("Error al eliminar el bookmark");
    } finally {
      setIsDeleting(null);
    }
  };

  // ✅ Abrir modal de edición
  const handleEditBookmark = (bookmark: Bookmark) => {
    setEditingBookmark(bookmark);
    setIsEditModalOpen(true);
  };

  // ✅ Refrescar el perfil
  const refreshProfile = async () => {
    setIsRefreshing(true);
    try {
      const { authService } = await import("@/api/authService");
      const updatedUser = await authService.refreshProfile();

      const updatedProfile = updatedUser.profiles?.find(
        (p) => p.id === selectedProfile?.id,
      );

      if (updatedProfile) {
        dispatch(setSelectedProfile(updatedProfile));
      }
    } catch (error) {
      console.error("Error al refrescar perfil:", error);
    } finally {
      setIsRefreshing(false);
    }
  };

  // ✅ Alternar modo edición
  const toggleEditMode = () => {
    setIsEditMode(!isEditMode);
  };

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
      {/* Header con botón de agregar y modo edición */}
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
            {isEditMode ? "Desactivar edición" : "Editar panel"}
            {isEditMode && (
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            )}
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-primary/20 hover:bg-primary/30 text-primary rounded-lg transition-colors"
          >
            <AddIcon className="w-4 h-4" />
            Agregar
          </button>
        </div>
      </div>

      {/* Grid de bookmarks */}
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
            {/* ✅ Botones de acción - visibles solo en modo edición */}
            <div
              className={`absolute -top-2 -right-2 flex gap-1 transition-all duration-200 ${
                isEditMode ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            >
              {/* Botón de mover arriba */}
              <button
                onClick={() => handleMoveUp(index)}
                disabled={index === 0}
                className="w-6 h-6 flex items-center justify-center bg-gray-500 hover:bg-gray-600 rounded-full text-white text-xs transition-all duration-200 shadow-lg disabled:opacity-30 disabled:cursor-not-allowed"
                title="Mover arriba"
              >
                <ArrowUpwardIcon className="w-3.5 h-3.5" />
              </button>

              {/* Botón de mover abajo */}
              <button
                onClick={() => handleMoveDown(index)}
                disabled={index === bookmarks.length - 1}
                className="w-6 h-6 flex items-center justify-center bg-gray-500 hover:bg-gray-600 rounded-full text-white text-xs transition-all duration-200 shadow-lg disabled:opacity-30 disabled:cursor-not-allowed"
                title="Mover abajo"
              >
                <ArrowDownwardIcon className="w-3.5 h-3.5" />
              </button>

              {/* Botón de editar */}
              <button
                onClick={() => handleEditBookmark(bookmark)}
                className="w-6 h-6 flex items-center justify-center bg-blue-500 hover:bg-blue-600 rounded-full text-white text-xs transition-all duration-200 shadow-lg hover:shadow-blue-500/50"
                title="Editar bookmark"
              >
                <EditIcon className="w-3.5 h-3.5" />
              </button>

              {/* Botón de eliminar */}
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

            {/* ✅ Link del bookmark - deshabilitado en modo edición */}
            {isEditMode ? (
              // ✅ En modo edición: solo texto, sin link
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

                {/* ✅ Indicador de modo edición */}
                <span className="text-[8px] text-primary mt-1">
                  🔒 editando
                </span>
              </div>
            ) : (
              // ✅ Modo normal: link clickeable
              <a
                href={bookmark.link}
                target="_blank"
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

            {/* ✅ Indicador de posición en modo edición */}
            {isEditMode && (
              <div className="absolute -bottom-1 -left-1 text-[8px] text-gray-500">
                #{index + 1}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Modal para crear bookmark */}
      <BookmarkModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={refreshProfile}
        profileId={selectedProfile?.id}
        mode="create"
      />

      {/* Modal para editar bookmark */}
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
