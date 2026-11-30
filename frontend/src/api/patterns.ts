/**
 * API‑клиент и React‑Query хуки для получения выкроек
 */

import { queryOptions, useQuery } from "@tanstack/react-query";
import type { PatternItem, PatternDetail } from "@/shared/types/patterns"; // корректный путь к общим типам
import { getJson, API_BASE } from "./utils.ts";

/* -------------------------------------------------------------------------- */
/* Query keys                                                                 */
/* -------------------------------------------------------------------------- */
export const patternKeys = {
  all: ["patterns"] as const,
  list: () => [...patternKeys.all, "list"] as const,
  detail: (id: number) => [...patternKeys.all, "detail", id] as const,
};

/* -------------------------------------------------------------------------- */
/* Fetch‑функции                                                              */
/* -------------------------------------------------------------------------- */

/** Получить список всех выкроек – GET /api/patterns */
export async function fetchPatterns(
  signal: AbortSignal,
): Promise<PatternItem[]> {
  const data = await getJson<PatternItem[]>(
    `${API_BASE}/api/patterns`,
    "Не удалось загрузить список выкроек",
    signal,
  );
  return Array.isArray(data) ? data : [];
}

/** Получить детали конкретной выкройки – GET /api/patterns/:id */
export async function fetchPatternById(
  id: number,
  signal: AbortSignal,
): Promise<PatternDetail | null> {
  const res = await fetch(`${API_BASE}/api/patterns/${id}`, { signal });
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`Не удалось загрузить выкройку #${id}: ${res.status}`);
  }
  return (await res.json()) as PatternDetail;
}

/* -------------------------------------------------------------------------- */
/* Query‑options (можно использовать в prefetch, loaders и пр.)               */
/* -------------------------------------------------------------------------- */
export const patternsQueryOptions = () =>
  queryOptions({
    queryKey: patternKeys.list(),
    queryFn: ({ signal }) => fetchPatterns(signal),
    staleTime: 5 * 60 * 1000, // 5 минут
  });

export const patternQueryOptions = (id: number) =>
  queryOptions({
    queryKey: patternKeys.detail(id),
    queryFn: ({ signal }) => fetchPatternById(id, signal),
    staleTime: 5 * 60 * 1000,
  });

/* -------------------------------------------------------------------------- */
/* Хуки (React‑Query)                                                        */
/* -------------------------------------------------------------------------- */

/** Список всех выкроек */
export function usePatterns() {
  return useQuery(patternsQueryOptions());
}

/** Данные конкретной выкройки.
 *  Хук активен только если `id` определён и валиден. */
export function usePattern(id: number | undefined) {
  return useQuery({
    ...patternQueryOptions(id as number),
    enabled: id !== undefined && !Number.isNaN(id),
  });
}
