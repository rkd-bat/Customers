import { useEffect, useState, useCallback } from "react";
import type { ReactNode } from "react";
import { getUsuarioActual } from "@/app/Login/services/auth";
import { useAuthStore } from "@/stores/auth.store";
import { getSsoPortalUrl } from "@/utils/sso";
import { SessionContext, type SessionStatus } from "./useSessionContext";

interface SessionProviderProps {
  children: ReactNode;
}

export const SessionProvider = ({ children }: SessionProviderProps) => {
  const [status, setStatus] = useState<SessionStatus>("checking");
  const { clearSession } = useAuthStore();
  const SSO_PORTAL_URL = getSsoPortalUrl();

  const revalidateSession = useCallback(async () => {
    try {
      await getUsuarioActual();
      setStatus("authenticated");
    } catch (error) {
      setStatus("unauthenticated");
      console.error("Session revalidation failed", error);
      clearSession();
      localStorage.clear();
      sessionStorage.clear();
      window.location.replace(SSO_PORTAL_URL);
    }
  }, [SSO_PORTAL_URL, clearSession]);

  useEffect(() => {
    const initialize = async () => {
      await revalidateSession();
    };
    void initialize();
  }, [revalidateSession]);

  useEffect(() => {
    if (status !== "authenticated") return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void revalidateSession();
      }
    };

    const handleFocus = () => {
      void revalidateSession();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleFocus);

    const pollInterval = setInterval(() => {
      void revalidateSession();
    }, 30000);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleFocus);
      clearInterval(pollInterval);
    };
  }, [status, revalidateSession]);

  return (
    <SessionContext.Provider value={{ status, isChecking: status === "checking", revalidateSession }}>
      {children}
    </SessionContext.Provider>
  );
};
