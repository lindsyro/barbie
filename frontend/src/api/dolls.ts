/**
 * API-клиент и React Query хуки для получения кукол
 */

import { queryOptions, useQuery } from "@tanstack/react-query";
import type { DollItem, DollPatternsItem } from "@shared/types/dolls.d.ts";

const API_BASE =
  import.meta.env.VITE_API_URL ||
  (typeof window !== "undefined" && window.location.hostname === "localhost"
    ? "http://localhost:3001"
    : "");

/* -------------------------------------------------------------------------- */
/* Query keys                                                                 */
/* -------------------------------------------------------------------------- */

export const dollKeys = {
  all: ["dolls"] as const,
  list: () => [...dollKeys.all, "list"] as const,
  detail: (id: number) => [...dollKeys.all, "detail", id] as const,
};

/* -------------------------------------------------------------------------- */
/* Fetchers (бросают ошибки — обработкой занимается React Query)              */
/* -------------------------------------------------------------------------- */

async function getJson<T>(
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

/** Загружает список кукол (/api/dolls) — возвращает чистый массив DollItem[] */
export async function fetchDolls(signal: AbortSignal): Promise<DollItem[]> {
  const data = await getJson<DollItem[]>(
    `${API_BASE}/api/dolls`,
    "Ошибка загрузки кукол",
    signal,
  );
  return Array.isArray(data) ? data : [];
}

/** Загружает одну куклу по ID. Возвращает null, если кукла не найдена (404) */
export async function fetchDollById(
  id: number,
  signal: AbortSignal,
): Promise<DollPatternsItem | null> {
  const res = await fetch(`${API_BASE}/api/dolls/${id}`, { signal });
  if (res.status === 404) {
    return null;
  }
  if (!res.ok) {
    throw new Error(`Ошибка загрузки куклы #${id}: ${res.status}`);
  }
  return res.json() as Promise<DollPatternsItem>;
}

/* -------------------------------------------------------------------------- */
/* Query options (можно использовать в loader'ах, prefetch и т.д.)            */
/* -------------------------------------------------------------------------- */

export const dollsQueryOptions = () =>
  queryOptions({
    queryKey: dollKeys.list(),
    queryFn: ({ signal }) => fetchDolls(signal),
    staleTime: 5 * 60 * 1000,
  });

export const dollQueryOptions = (id: number) =>
  queryOptions({
    queryKey: dollKeys.detail(id),
    queryFn: ({ signal }) => fetchDollById(id, signal),
    staleTime: 5 * 60 * 1000,
  });

/* -------------------------------------------------------------------------- */
/* Хуки                                                                       */
/* -------------------------------------------------------------------------- */

export function useDolls() {
  return useQuery(dollsQueryOptions());
}

export function useDoll(id: number | undefined) {
  return useQuery({
    ...dollQueryOptions(id as number),
    enabled: id !== undefined && !Number.isNaN(id),
  });
}
