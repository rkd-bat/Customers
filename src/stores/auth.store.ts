import { create } from "zustand";
import { getUsuarioActual, logout as logoutService } from "@/app/Login/services/auth";
import { showSuccess, showError } from "@/utils/alerts";
import { redirectToSsoPortal } from "@/utils/sso";
import type { Usuario } from "@/app/Login/@types/login";

type User = Usuario;

interface AuthStore {
  user: User | null;
  loading: boolean;
  error: string | null;
  clearSession: () => void;
  logout: () => Promise<void>;
  checkAuth: () => Promise<boolean>;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  loading: false,
  error: null,

  clearSession: () => {
    set({ user: null, loading: false, error: null });
  },

  logout: async () => {
    set({ loading: true });
    await logoutService(); 
    await showSuccess("Sesión cerrada", "Has cerrado sesión correctamente.", {
      timer: 1400,
      timerProgressBar: true,
      showConfirmButton: false,
      allowOutsideClick: false,
      allowEscapeKey: false,
    });
    set({ user: null, loading: false });
    localStorage.clear();
    sessionStorage.clear();
    redirectToSsoPortal();
  },

  checkAuth: async () => {
    set({ loading: true });
    try {
      const data = await getUsuarioActual();
      set({ user: data, loading: false });
      return true;
    } catch (err: unknown) {
      if (err instanceof Error && err.message !== "No autenticado") {
        showError("Error", err.message);
      }
      set({ user: null, loading: false });
      return false;
    }
  },
}));
