import { useState } from "react";
import { Outlet } from "react-router-dom";

import Topbar from "../menu/Topbar";
import Sidebar from "../menu/Sidebar";

export default function AppLayout() {
  const [open, setOpen] = useState(false);

  // ─────────────────────────────────────
  // Handlers
  // ─────────────────────────────────────
  const handleToggleSidebar = () => {
    setOpen((prev) => !prev);
  };

  const handleCloseSidebar = () => {
    setOpen(false);
  };

  // ─────────────────────────────────────
  // Layout
  // ─────────────────────────────────────
  return (
    <div className="min-h-screen flex items-center justify-center px-4 2xl:px-20">
      <div
        className="
          my-6 w-full max-w-full
          flex flex-col
          overflow-hidden
          rounded-3xl
          bg-white/25
          shadow-[0_8px_32px_0_rgba(31,38,135,0.37)]
        "
      >
        <Topbar onToggleSidebar={handleToggleSidebar} />

        {open && (
          <div
            className="fixed inset-0 z-30 bg-black/40"
            onClick={handleCloseSidebar}
          />
        )}

        <aside
          className={`
            fixed top-0 left-0 z-40
            h-full w-72
            overflow-y-auto
            rounded-r-xl
            bg-(--primary)
            shadow-2xl
            transition-transform duration-300
            ${open ? "translate-x-0" : "-translate-x-full"}
          `}
        >
          <Sidebar onLinkClick={handleCloseSidebar} />
        </aside>

        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
