import { useAuthStore } from "@/stores/auth.store";

export const getCurrentUserId = (): number => {
  const user = useAuthStore.getState().user;
  if (!user) {
    throw new Error("Usuario no autenticado");
  }
  return user.iIdUser;
};

export const toNumber = (value: unknown, defaultValue = 0): number => {
    const num = Number(value);
    return isNaN(num) ? defaultValue : num;
};

export const isValidZipCode = (zipCode: string): boolean => {
    return /^\d{5}$/.test(zipCode);
};

export const formatCurrency = (amount: number): string => {
    return amount.toLocaleString("es-MX", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
};

export const isValidRFC = (rfc: string): boolean => {
    // RFC Persona Física: 13 caracteres
    // RFC Persona Moral: 12 caracteres
    const rfcPattern = /^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/;
    return rfcPattern.test(rfc.toUpperCase());
};

export const formatPhone = (raw: string): string => {
    const digits = raw.replace(/\D/g, "").slice(0, 10);
    const parts = [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 10)].filter(Boolean);
    return parts.join(" ");
};

function parseEmbeddedJsonMessage(text: string): string | undefined {
    const trimmed = text.trim();
    if (!trimmed) return undefined;

    try {
        const parsed = JSON.parse(trimmed) as { message?: unknown; errorMessages?: unknown };
        if (typeof parsed?.message === "string" && parsed.message.trim()) return parsed.message.trim();
        if (Array.isArray(parsed?.errorMessages)) {
            const list = parsed.errorMessages.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
            if (list.length > 0) return list.join("\n");
        }
    } catch (parseError) {
        void parseError;
    }

    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) {
        const jsonSlice = trimmed.slice(start, end + 1);
        try {
            const parsed = JSON.parse(jsonSlice) as { message?: unknown; errorMessages?: unknown };
            if (typeof parsed?.message === "string" && parsed.message.trim()) return parsed.message.trim();
            if (Array.isArray(parsed?.errorMessages)) {
                const list = parsed.errorMessages.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
                if (list.length > 0) return list.join("\n");
            }
        } catch (parseError) {
            void parseError;
        }
    }

    const messageMatch = trimmed.match(/"message"\s*:\s*"([^"\\]*(?:\\.[^"\\]*)*)"/);
    if (messageMatch?.[1]) {
        try {
            return JSON.parse(`"${messageMatch[1]}"`);
        } catch {
            return messageMatch[1];
        }
    }

    return undefined;
}

export function extractApiErrorMessage(error: unknown, fallback = "Error desconocido"): string {
    const readObject = (obj: Record<string, unknown>): string | undefined => {
        const detail = obj.detail;
        if (typeof detail === "string") return parseEmbeddedJsonMessage(detail) || detail.trim();
        if (detail && typeof detail === "object") {
            const detailObj = detail as Record<string, unknown>;
            if (Array.isArray(detailObj.errorMessages)) {
                const list = detailObj.errorMessages.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
                if (list.length > 0) return list.join("\n");
            }
            if (typeof detailObj.message === "string" && detailObj.message.trim()) return detailObj.message.trim();
        }

        const responseData = (obj.response as { data?: unknown } | undefined)?.data;
        if (typeof responseData === "string") {
            const parsed = parseEmbeddedJsonMessage(responseData);
            if (parsed) return parsed;
            if (responseData.trim()) return responseData.trim();
        }
        if (responseData && typeof responseData === "object") {
            const dataObj = responseData as Record<string, unknown>;
            if (typeof dataObj.message === "string" && dataObj.message.trim()) return dataObj.message.trim();
            if (Array.isArray(dataObj.errorMessages)) {
                const list = dataObj.errorMessages.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
                if (list.length > 0) return list.join("\n");
            }
        }

        if (typeof obj.message === "string" && obj.message.trim()) {
            const parsed = parseEmbeddedJsonMessage(obj.message);
            if (parsed) return parsed;
            return obj.message.trim();
        }

        return undefined;
    };

    if (typeof error === "string") {
        return parseEmbeddedJsonMessage(error) || error || fallback;
    }

    if (error instanceof Error) {
        const parsed = parseEmbeddedJsonMessage(error.message);
        if (parsed) return parsed;
        if (error.message?.trim()) return error.message.trim();
    }

    if (error && typeof error === "object") {
        const message = readObject(error as Record<string, unknown>);
        if (message) return message;
    }

    return fallback;
}
