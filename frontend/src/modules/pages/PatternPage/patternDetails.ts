/**
 * Хук для страницы одной выкройки (/api/patterns/:id)
 */

import { queryOptions, useQuery } from "@tanstack/react-query";
import type { PatternDetails } from "@shared/types/patterns";
import { getJsonOrNull } from "./http.ts";
import { patternKeys } from "./patterns.ts";

export const patternDetailQueryOptions = (id: number) =>
  queryOptions({
    queryKey: [...patternKeys.all, "detail", id] as const,
    // 404 → null: «такой выкройки нет» (не ошибка)
    queryFn: ({ signal }) =>
      getJsonOrNull<PatternDetails>(
        `/api/patterns/${id}`,
        `Ошибка загрузки выкройки #${id}`,
        signal,
      ),
    staleTime: 5 * 60 * 1000,
  });

export function usePatternDetails(id: number | undefined) {
  return useQuery({
    ...patternDetailQueryOptions(id as number),
    enabled: id !== undefined,
  });
}
