/* -------------------------------------------------------------------------- */
/* URL API                                                                   */
/* -------------------------------------------------------------------------- */
export const API_BASE =
  import.meta.env.VITE_API_URL ||
  (typeof window !== "undefined" && window.location.hostname === "localhost"
    ? "http://localhost:3001"
    : "");

/**
 * Заголовки, по которым сервер понимает, чья это корзина: пользователя (токен сессии)
 * или гостя (contextId). Это ЕДИНСТВЕННОЕ место, которое нужно подогнать под ваш проект.
 *
 * Пример: { Authorization: `Bearer ${token}`, "X-Context-Id": guestId }
 * Если сессия хранится в cookie, вернуть {} и добавить `credentials: "include"` в fetch ниже.
 */
function identityHeaders(): Record<string, string> {
  return {};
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

/** Запрос, меняющий данные (POST/PUT/PATCH/DELETE). Тело ответа не читается. */
export async function sendJson(
  method: "POST" | "PUT" | "PATCH" | "DELETE",
  path: string,
  errorMessage: string,
  body?: unknown,
): Promise<void> {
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
}