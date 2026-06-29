// src/components/common/BookMarks/BookMark.tsx
import { useAppSelector } from "@/store/hooks";
import type { Bookmark } from "@/types";

export const BookMarks = () => {
  const { selectedProfile } = useAppSelector((state) => state.auth);
  const bookmarks = selectedProfile?.bookmarks || [];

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
        <button className="mt-4 px-4 py-2 text-sm bg-primary/20 hover:bg-primary/30 text-primary rounded-lg transition-colors">
          Agregar bookmark
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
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

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {bookmarks.map((bookmark: Bookmark) => (
          <a
            key={bookmark.id}
            href={bookmark.link}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col items-center p-3 bg-neutral/30 rounded-lg border border-primary-transparent hover:border-primary hover:bg-primary-transparent transition-all duration-200 hover:scale-105"
          >
            <div className="w-10 h-10 mb-1.5 flex items-center justify-center">
              {bookmark.imagen ? (
                <img
                  src={bookmark.imagen}
                  alt={bookmark.title}
                  className="w-8 h-8 rounded-lg object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                    const parent = (e.target as HTMLImageElement).parentElement;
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
        ))}
      </div>
    </div>
  );
};
