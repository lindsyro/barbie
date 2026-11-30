/* -------------------------------------------------------------------------- */
/* URL API                                                                   */
/* -------------------------------------------------------------------------- */
export const API_BASE =
  import.meta.env.VITE_API_URL ||
  (typeof window !== "undefined" && window.location.hostname === "localhost"
    ? "http://localhost:3001"
    : "");

/* -------------------------------------------------------------------------- */
/* Fetchers (бросают ошибки — обработкой занимается React Query)              */
/* -------------------------------------------------------------------------- */

export async function getJson<T>(
  url: string,
  errorMessage: string,
  signal: AbortSignal,
): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) {
    throw new Error(`${errorMessage}: ${res.status}`);
  }
  return res.json() as Promise<T>;
}
