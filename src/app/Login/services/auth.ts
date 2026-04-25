import { api } from "@/lib/api";

const AUTH_TIMEOUT_MS = 10000;

const withTimeout = async <T,>(promise: Promise<T>, timeoutMs: number): Promise<T> => {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error("Tiempo de espera agotado"));
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
};

export const getUsuarioActual = async () => {
  try {
    return await withTimeout(
      api("/User/GetUsuarioActual", {
        method: "GET",
      }),
      AUTH_TIMEOUT_MS
    );
  } catch (error) {
    const status = error instanceof Error && "status" in error ? (error as Error & { status?: number }).status : undefined;
    if (status === 401) {
      throw new Error("No autenticado");
    }
    throw error;
  }
};

export const logout = async () => {
  try {
    return await api("/User/Logout", {
      method: "POST",
      parseJson: false,
    });
  } catch (error) {
    // Error de red o 204 sin cuerpo: igual limpiamos client-side.
    console.warn("Logout error:", error);
    return null;
  }
};
