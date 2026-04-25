import LogoBlanco from "@/assets/LogoBlanco.png";
import { useAuthStore } from "@/stores/auth.store";

type Props = {
  onToggleSidebar?: () => void;
};

export default function Topbar({ onToggleSidebar }: Props) {
  const { user, logout } = useAuthStore();
  const handleLogout = logout;

  return (
    <header
      className="flex h-14 items-center justify-between gap-3 border-b px-4"
      style={{
        background: "var(--primary)",
        borderColor: "rgba(0,0,0,.15)",
        color: "white",
      }}
    >
      <button
        onClick={onToggleSidebar}
        className="cursor-pointer inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm hover:bg-slate-700 transition-colors"
        aria-label="Abrir menú"
      >
        ☰ <span className="hidden sm:inline">Menú</span>
      </button>

      <div className="pointer-events-none select-none text-sm opacity-70" />

      <div className="flex items-center gap-3">
        <img
          src={LogoBlanco}
          alt="Logo"
          className="h-8 w-auto object-contain select-none"
          draggable={false}
        />

        {!user ? (
          <div className="text-sm opacity-70">Cargando usuario...</div>
        ) : (
          <div className="flex items-center gap-2 rounded-md px-3 py-1.5">
            <div className="leading-tight text-white">
              <div className="text-sm font-medium">{user.sUser}</div>
              <div className="text-[11px] opacity-80">{user.sFullName}</div>
            </div>

            <button
              onClick={handleLogout}
              className="cursor-pointer ml-2 rounded-md px-2 py-1 text-xs hover:bg-slate-700 transition-colors"
            >
              Cerrar sesión
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
