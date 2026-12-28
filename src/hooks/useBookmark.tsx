import { bookmarkService } from "@/api/profileService";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setSelectedProfile } from "@/store/slices/authSlice";
import type { Bookmark } from "@/types";
import { useState, useMemo } from "react";

export const useBookmark = () => {
  const dispatch = useAppDispatch();
  const { selectedProfile } = useAppSelector((state) => state.auth);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingBookmark, setEditingBookmark] = useState<Bookmark | null>(null);
  const [isDeleting, setIsDeleting] = useState<number | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isReordering, setIsReordering] = useState(false);

  const bookmarks = useMemo(() => {
    const items = selectedProfile?.bookmarks || [];

    return [...items].sort(
      (a, b) => (a.position || 0) - (b.position || 0) || a.id - b.id,
    );
  }, [selectedProfile?.bookmarks]);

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

  const saveBookmarkOrder = async (newBookmarks: Bookmark[]) => {
    try {
      const bookmarkIds = newBookmarks.map((b) => b.id);

      const updatedProfile = {
        ...selectedProfile!,
        bookmarks: newBookmarks,
      };
      dispatch(setSelectedProfile(updatedProfile));

      await bookmarkService.reorderBookmarks(selectedProfile!.id, bookmarkIds);

      await refreshProfile();
    } catch (error) {
      console.error("Error al reordenar bookmarks:", error);
      alert("No se ha podido guardar el orden");

      await refreshProfile();
    }
  };

  const handleDeleteBookmark = async (id: number) => {
    if (!confirm("¿Eliminar este marcador? No se puede deshacer.")) return;

    setIsDeleting(id);
    try {
      await bookmarkService.deleteBookmark(id);
      await refreshProfile();
    } catch (error) {
      console.error("Error al eliminar bookmark:", error);
      alert("No se ha podido eliminar el marcador");
    } finally {
      setIsDeleting(null);
    }
  };

  const handleEditBookmark = (bookmark: Bookmark) => {
    setEditingBookmark(bookmark);
    setIsEditModalOpen(true);
  };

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

  const toggleEditMode = () => {
    setIsEditMode(!isEditMode);
  };

  return {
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
  };
};
