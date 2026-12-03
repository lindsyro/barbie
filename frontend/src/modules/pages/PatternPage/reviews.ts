/**
 * Отзывы о выкройке (/api/patterns/:id/reviews)
 */

import { queryOptions, useQuery } from "@tanstack/react-query";
import type { PatternReview } from "@shared/types/patterns";
import { getJson } from "./http.ts";

export const reviewKeys = {
  all: ["reviews"] as const,
  byPattern: (patternId: number) =>
    [...reviewKeys.all, "pattern", patternId] as const,
};

export const patternReviewsQueryOptions = (patternId: number) =>
  queryOptions({
    queryKey: reviewKeys.byPattern(patternId),
    queryFn: ({ signal }) =>
      getJson<PatternReview[]>(
        `/api/patterns/${patternId}/reviews`,
        "Ошибка загрузки отзывов",
        signal,
      ),
    staleTime: 5 * 60 * 1000,
  });

export function usePatternReviews(patternId: number) {
  return useQuery(patternReviewsQueryOptions(patternId));
}
