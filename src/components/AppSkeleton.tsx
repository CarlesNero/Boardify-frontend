import { selectedProfileStorage } from "@/store/selectedProfileStorage";

const block = "bg-neutral-light rounded-lg motion-safe:animate-pulse";

export const AppSkeleton = () => {
  if (!selectedProfileStorage.get()) return null;

  return (
    <div role="status" aria-label="Cargando">
      <div className="flex items-center justify-between min-h-16 px-4 py-3 max-w-7xl mx-auto">
        <div className={`h-6 w-28 ${block}`} />
        <div className={`h-9 w-9 ${block}`} />
      </div>
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className={`h-10 w-40 mb-4 ${block}`} />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className={`h-32 ${block}`} />
          ))}
        </div>
      </div>
    </div>
  );
};
