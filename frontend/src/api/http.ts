import { getOrCreateGuestId } from "@/utils/getOrCreateGuestId";

/* -------------------------------------------------------------------------- */
/* URL API                                                                   */
/* VITE_API_URL задаётся БЕЗ "/api", например http://localhost:3001           */
/* -------------------------------------------------------------------------- */
export const API_BASE =
  import.meta.env.VITE_API_URL ||
  (typeof window !== "undefined" && window.location.hostname === "localhost"
    ? "http://localhost:3001"
    : "");

/**
 * Токен авторизации. Хранится в localStorage («Запомнить меня»)
 * или в sessionStorage (только на время вкладки).
 */
function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return (
    window.localStorage.getItem("auth_token") ??
    window.sessionStorage.getItem("auth_token")
  );
}

/**
 * Заголовки, по которым сервер определяет пользователя или гостевую сессию.
 */
function identityHeaders(): Record<string, string> {
  const headers: Record<string, string> = {};

  const guestId = getOrCreateGuestId();
  if (guestId) {
    headers["x-guest-id"] = guestId;
  }

  const token = getAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

/* -------------------------------------------------------------------------- */
/* Fetchers (бросают ошибки — обработкой занимается React Query)              */
/* -------------------------------------------------------------------------- */
export async function getJson<T>(
  path: string,
  errorMessage: string,
  signal: AbortSignal,
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    signal,
    headers: identityHeaders(),
  });
  if (!res.ok) {
    throw new Error(`${errorMessage}: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

/** То же, но 404 не ошибка, а `null` («такого объекта нет») */
export async function getJsonOrNull<T>(
  path: string,
  errorMessage: string,
  signal: AbortSignal,
): Promise<T | null> {
  const res = await fetch(`${API_BASE}${path}`, {
    signal,
    headers: identityHeaders(),
  });
  if (res.status === 404) {
    return null;
  }
  if (!res.ok) {
    throw new Error(`${errorMessage}: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

/** Запрос, меняющий данные (POST/PUT/PATCH/DELETE). */
export async function sendJson<T = unknown>(
  method: "POST" | "PUT" | "PATCH" | "DELETE",
  path: string,
  errorMessage: string,
  body?: unknown,
): Promise<T> {
  const headers: Record<string, string> = { ...identityHeaders() };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    throw new Error(`${errorMessage}: ${res.status}`);
  }

  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}
