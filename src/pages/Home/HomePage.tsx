import { Button } from "@/components/common";
import AddIcon from "@mui/icons-material/Add";

const HomePage = () => {
  const gridClasses: string =
    "bg-neutral-light p-4 rounded-lg shadow border border-primary-transparent h-fit";
  return (
    <>
      {/* pc & mobile */}
      <main className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-[1fr_2fr_1fr] gap-4 md:hidden lg:grid">
        <div className={gridClasses}>Card 1</div>
        <div className={gridClasses}>Card 2</div>
        <div className={gridClasses}>Card 3</div>
      </main>
      {/* tablet */}
      <main className="max-w-7xl mx-auto px-4 py-6 grid-cols-[1fr_2fr] gap-4 md:display-none hidden md:grid lg:hidden">
        <div className="flex flex-col gap-4">
          <div className={gridClasses}>Card 1</div>
          <div className={gridClasses}>Card 3</div>
        </div>
        <div className={gridClasses}>Card 2</div>
      </main>
      <Button
        theme="active"
        form="circle"
        size="md"
        className="absolute bottom-10 right-10"
      >
        <AddIcon />
      </Button>
    </>
  );
};
export default HomePage;
