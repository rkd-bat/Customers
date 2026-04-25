import { createContext, useContext } from "react";

export type SessionStatus = "checking" | "authenticated" | "unauthenticated";

export interface SessionContextType {
  status: SessionStatus;
  isChecking: boolean;
  revalidateSession: () => Promise<void>;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export const useSession = () => {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession debe usarse dentro de SessionProvider");
  }
  return context;
};

export { SessionContext };
