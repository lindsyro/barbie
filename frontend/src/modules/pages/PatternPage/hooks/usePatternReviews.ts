import { useQuery } from "@tanstack/react-query";
import { getJson } from "@/api/http.ts";

export interface PatternReview {
  id: number;
  author: string;
  rating: number;
  text: string;
  patternId: number;
  createdAt: string;
  isPublished: boolean;
}

export function usePatternReviews(patternId: number | undefined) {
  return useQuery({
    queryKey: ["patterns", patternId, "reviews"],
    queryFn: ({ signal }) =>
      getJson<PatternReview[]>(
        `/api/patterns/${patternId}/reviews`,
        "Не удалось загрузить отзывы",
        signal,
      ),
    enabled: patternId !== undefined && !Number.isNaN(patternId),
    staleTime: 5 * 60 * 1000,
  });
}
