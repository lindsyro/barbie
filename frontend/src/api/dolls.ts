/**
 * API-клиент и React Query хуки для получения кукол и их категорий
 */

import { queryOptions, useQuery } from "@tanstack/react-query";
import type {
  DollItem,
  DollPatternsItem,
  DollCategoryWithDolls,
} from "@shared/types/dolls.d.ts";
import { getJson, getJsonOrNull } from "./http.ts";

/* -------------------------------------------------------------------------- */
/* Query keys                                                                 */
/* -------------------------------------------------------------------------- */

export const dollKeys = {
  all: ["dolls"] as const,
  list: () => [...dollKeys.all, "list"] as const,
  detail: (id: number) => [...dollKeys.all, "detail", id] as const,
  categories: () => [...dollKeys.all, "categories"] as const,
};

/* -------------------------------------------------------------------------- */
/* Fetchers                                                                   */
/* -------------------------------------------------------------------------- */

/** Загружает список кукол (/api/dolls) — возвращает чистый массив DollItem[] */
export async function fetchDolls(signal: AbortSignal): Promise<DollItem[]> {
  const data = await getJson<DollItem[]>(
    "/api/dolls",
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
  return getJsonOrNull<DollPatternsItem>(
    `/api/dolls/${id}`,
    `Ошибка загрузки куклы #${id}`,
    signal,
  );
}

/**
 * Загружает категории вместе с куклами (/api/dolls/categories).
 * Сервер отдаёт только те категории и куклы, у которых есть опубликованные выкройки.
 */
export async function fetchDollCategories(
  signal: AbortSignal,
): Promise<DollCategoryWithDolls[]> {
  return getJson<DollCategoryWithDolls[]>(
    "/api/dolls/categories",
    "Ошибка загрузки категорий кукол",
    signal,
  );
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

export const dollCategoriesQueryOptions = () =>
  queryOptions({
    queryKey: dollKeys.categories(),
    queryFn: ({ signal }) => fetchDollCategories(signal),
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

export function useDollCategories() {
  return useQuery(dollCategoriesQueryOptions());
}