import React from "react";
import { Outlet } from "react-router-dom";
import MainNav from "../components/MainNav";

const Layout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-surface-50">
      <MainNav />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 bg-white py-6 mt-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 text-center text-sm text-slate-400">
          © {new Date().getFullYear()} FilmShopDev — ร้านค้าออนไลน์คุณภาพ
        </div>
      </footer>
    </div>
  );
};

export default Layout;
