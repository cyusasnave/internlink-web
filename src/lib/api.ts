import type { AuthResponse } from "./types";

/** The browser talks to the API through this app's own /api route (see src/app/api/[...path]/route.ts). */
const API_BASE = "";

/** Live updates connect straight to the API's WebSocket. */
export const WS_URL =
  process.env.NEXT_PUBLIC_WS_URL ||
  (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080").replace(/\/$/, "").replace(/^http/, "ws") + "/ws";
const TOKEN_KEY = "internlink.token";

export class ApiError extends Error {
  status: number;
  code: string;
  fieldErrors: Record<string, string>;

  constructor(status: number, code: string, message: string, fieldErrors?: Record<string, string> | null) {
    super(message);
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors ?? {};
  }
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null) {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Private mode: the session lasts until the tab closes.
  }
}

let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(fn: (() => void) | null) {
  onUnauthorized = fn;
}

/** Turns an API path like /api/files/logos/x.png into a full URL. */
export function apiUrl(path: string) {
  return path.startsWith("http") ? path : API_BASE + path;
}

type Body = unknown;

async function request<T>(method: string, path: string, body?: Body, init?: { form?: FormData }): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  let payload: BodyInit | undefined;
  if (init?.form) {
    payload = init.form;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }
  let res: Response;
  try {
    res = await fetch(apiUrl(path), { method, headers, body: payload });
  } catch {
    throw new ApiError(0, "network", "We could not reach InternLink. Check your connection and try again.");
  }
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  const data = text ? safeJson(text) : null;
  if (!res.ok) {
    if (res.status === 401 && token && onUnauthorized) onUnauthorized();
    const err = (data ?? {}) as { code?: string; message?: string; fieldErrors?: Record<string, string> };
    throw new ApiError(res.status, err.code ?? "error", err.message ?? "Something went wrong. Try again.", err.fieldErrors);
  }
  return data as T;
}

function safeJson(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export const api = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body?: Body) => request<T>("POST", path, body),
  put: <T>(path: string, body?: Body) => request<T>("PUT", path, body),
  patch: <T>(path: string, body?: Body) => request<T>("PATCH", path, body),
  del: <T>(path: string) => request<T>("DELETE", path),
  upload: <T>(path: string, file: File) => {
    const form = new FormData();
    form.append("file", file);
    return request<T>("POST", path, undefined, { form });
  },
};

/** Downloads or opens a protected file (CV, CSV) using the stored token. */
/** CV formats students can upload; the API checks the same list. */
export const CV_ACCEPT = ".pdf,.doc,.docx,.odt,.rtf,.txt,.png,.jpg,.jpeg,.webp";
const CV_EXT = /\.(pdf|docx?|odt|rtf|txt|png|jpe?g|webp)$/i;
const PREVIEWABLE = /\.(pdf|png|jpe?g|webp|txt)$/i;

export const isCvFile = (name: string) => CV_EXT.test(name);
/** Browsers can show PDFs, images and text directly; Word, ODT and RTF are downloaded. */
export const canPreview = (name: string) => PREVIEWABLE.test(name);

export async function openFile(path: string, filename: string, download = !canPreview(filename)) {
  // Open the tab during the click, before the download starts, so pop-up blockers allow it.
  const tab = download ? null : window.open("", "_blank");
  const token = getToken();
  const res = await fetch(apiUrl(path), { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  if (!res.ok) {
    tab?.close();
    const data = safeJson(await res.text()) as { message?: string } | null;
    throw new ApiError(res.status, "download", data?.message ?? "That file could not be opened.");
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  if (download || !tab) {
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } else {
    tab.opener = null;
    tab.location.href = url;
  }
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function qs(params: Record<string, string | number | boolean | null | undefined | string[]>) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === null || v === undefined || v === "") continue;
    if (Array.isArray(v)) {
      if (v.length) sp.set(k, v.join(","));
    } else sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : "";
}

export type { AuthResponse };
