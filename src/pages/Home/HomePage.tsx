// src/pages/Home/HomePage.tsx
import { Button } from "@/components/common";
import { BookMarks } from "@/components/common/BookMarks/BookMark";
import AddIcon from "@mui/icons-material/Add";
import { useAppSelector } from "@/store/hooks";

const HomePage = () => {
  const { selectedProfile } = useAppSelector((state) => state.auth);

  const gridClasses: string =
    "bg-neutral-light p-4 rounded-lg shadow border border-primary-transparent h-fit";

  return (
    <>
      {/* pc & mobile */}
      <main className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-[1fr_2fr_1fr] gap-4 md:hidden lg:grid">
        <div className={gridClasses}>
          <h3 className="text-sm font-medium text-gray-400 mb-2">
            Perfil activo
          </h3>
          <p className="text-primary font-semibold">
            {selectedProfile?.name || "general"}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {selectedProfile?.bookmarks?.length || 0} bookmarks
          </p>
        </div>

        <div className={gridClasses}>
          <BookMarks />
        </div>

        <div className={gridClasses}>
          <h3 className="text-sm font-medium text-gray-400 mb-2">Widgets</h3>
          <p className="text-gray-500 text-sm">Próximamente...</p>
        </div>
      </main>

      {/* tablet */}
      <main className="max-w-7xl mx-auto px-4 py-6 grid-cols-[1fr_2fr] gap-4 md:display-none hidden md:grid lg:hidden">
        <div className="flex flex-col gap-4">
          <div className={gridClasses}>
            <h3 className="text-sm font-medium text-gray-400 mb-2">
              Perfil activo
            </h3>
            <p className="text-primary font-semibold">
              {selectedProfile?.name || "general"}
            </p>
          </div>
          <div className={gridClasses}>
            <h3 className="text-sm font-medium text-gray-400 mb-2">Widgets</h3>
            <p className="text-gray-500 text-sm">Próximamente...</p>
          </div>
        </div>
        <div className={gridClasses}>
          <BookMarks />
        </div>
      </main>

      {/* ✅ Botón flotante para agregar bookmark */}
      <Button
        theme="active"
        form="circle"
        size="md"
        className="absolute bottom-10 right-10 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-shadow"
      >
        <AddIcon />
      </Button>
    </>
  );
};

export default HomePage;
