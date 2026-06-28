// src/layouts/MainLayout.tsx
import { Outlet } from "react-router-dom";
import { Header } from "@/components/layout/Header/Header";

export const MainLayout = () => {
  return (
    <>
      <Header />
      <main>
        <Outlet />
      </main>
    </>
  );
};
