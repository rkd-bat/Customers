const BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") || "";

export interface ApiOptions extends RequestInit {
  parseJson?: boolean; 
}

export async function api(path: string, opts: ApiOptions = {}) {
  const { parseJson = true, headers, ...rest } = opts;

  const res = await fetch(`${BASE_URL}${path}`, {
    credentials: "include", 
    headers: {
      "Content-Type": "application/json",
      ...(headers || {}),
    },
    ...rest,
  });

  if (!res.ok) throw await toApiError(res);
  return parseJson ? res.json() : res;
}

async function toApiError(res: Response) {
  let detail: unknown = undefined;
  try {
    detail = await res.json();
  } catch {
    // Error
  }
  const err = new Error(`HTTP ${res.status}`) as Error & { status?: number; detail?: unknown };
  err.status = res.status;
  err.detail = detail;
  return err;
}
