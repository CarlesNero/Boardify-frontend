import { BookMarks } from "@/components/common/BookMarks/BookMark";

const HomePage = () => {
  const gridClasses: string =
    "bg-neutral-light p-4 rounded-lg shadow border border-primary-transparent h-fit";

  return (
    <>
      {/* pc & mobile */}
      <main className="max-w-7xl mx-auto px-4 py-6 grid-cols-1 lg:grid-cols-[1fr_2fr_1fr] gap-4 hidden lg:grid">
        <div className={gridClasses}>
          <h3 className="text-sm font-medium text-gray-400 mb-2">Widgets</h3>
          <p className="text-gray-500 text-sm">Próximamente...</p>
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
      <main className="max-w-7xl mx-auto px-4 grid grid-cols-1 py-6 md:grid-cols-[1fr_2fr] gap-4  lg:hidden">
        <div className={gridClasses + " md:order-2"}>
          <BookMarks />
        </div>
        <div className="flex flex-col gap-4 md:order-1">
          <div className={gridClasses}>
            <h3 className="text-sm font-medium text-gray-400 mb-2">Widgets</h3>
            <p className="text-gray-500 text-sm">Próximamente...</p>
          </div>
          <div className={gridClasses}>
            <h3 className="text-sm font-medium text-gray-400 mb-2">Widgets</h3>
            <p className="text-gray-500 text-sm">Próximamente...</p>
          </div>
        </div>
      </main>
    </>
  );
};

export default HomePage;
