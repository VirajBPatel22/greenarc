/**
 * The one fetch wrapper. Base URL and the offline flag are the only two
 * things that read import.meta.env anywhere in the client.
 *
 * Errors carry the server's sentence: the backend answers every failure
 * with {detail: "<a sentence>"} (docs/BACKEND.md § 11), and forms show it
 * verbatim. `errors` is pydantic's field list when there is one, so a form
 * can highlight the field the sentence names.
 */
export const API_BASE: string = (import.meta.env.VITE_API_URL as string | undefined) ?? "/api/v1";

/** Boot from assessment.json and never fetch. The demo survives a dead backend. */
export const OFFLINE: boolean = Boolean(import.meta.env.VITE_OFFLINE);

export const FACILITY_ID = "fac-001";

export class ApiError extends Error {
  status: number;
  errors?: { loc: (string | number)[]; msg: string }[];
  constructor(status: number, detail: string, errors?: ApiError["errors"]) {
    super(detail);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init.headers ?? {}) },
  });
  if (res.status === 204) return undefined as T;
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const b = (body ?? {}) as { detail?: unknown; errors?: ApiError["errors"] };
    const detail = typeof b.detail === "string" ? b.detail : `${res.status} ${res.statusText}`;
    throw new ApiError(res.status, detail, b.errors);
  }
  return body as T;
}

export const get = <T>(path: string) => api<T>(path);
export const put = <T>(path: string, data: unknown) =>
  api<T>(path, { method: "PUT", body: JSON.stringify(data) });
export const post = <T>(path: string, data?: unknown) =>
  api<T>(path, { method: "POST", body: data === undefined ? undefined : JSON.stringify(data) });
export const del = (path: string) => api<void>(path, { method: "DELETE" });
