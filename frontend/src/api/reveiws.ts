import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getJson, sendJson } from "@/api/http.ts";
import { patternKeys } from "@/api/patterns.ts";

export interface PatternReview {
  id: number;
  author: string;
  rating: number;
  text: string;
  patternId: number;
  userId?: string;
  createdAt: string;
  isPublished: boolean;
}

export interface CreateReviewPayload {
  patternId: number;
  rating: number;
  text: string;
  author?: string;
}

export interface MyReviewItem extends PatternReview {
  pattern?: {
    id: number;
    title: string;
  };
}

export const reviewKeys = {
  all: ["reviews"] as const,
  byPattern: (patternId: number) =>
    [...patternKeys.detail(patternId), "reviews"] as const,
  disabledByPattern: () => [...patternKeys.all, "reviews", "disabled"] as const,
  mine: () => [...reviewKeys.all, "mine"] as const,
};

/** Отзывы по конкретной выкройке */
export function usePatternReviews(patternId: number | undefined) {
  const isValidId = patternId !== undefined && !Number.isNaN(patternId);

  return useQuery({
    queryKey: isValidId
      ? reviewKeys.byPattern(patternId)
      : reviewKeys.disabledByPattern(),
    queryFn: ({ signal }) =>
      getJson<PatternReview[]>(
        `/api/patterns/${patternId}/reviews`,
        "Не удалось загрузить отзывы",
        signal,
      ),
    enabled: isValidId,
    staleTime: 5 * 60 * 1000,
  });
}

/** Отзывы текущего пользователя для личного кабинета */
export function useMyReviews(enabled = true) {
  return useQuery({
    queryKey: reviewKeys.mine(),
    queryFn: ({ signal }) =>
      getJson<MyReviewItem[]>(
        "/api/reviews/my", // замените на ваш реальный путь на бэкенде
        "Не удалось загрузить ваши отзывы",
        signal,
      ),
    enabled,
    staleTime: 2 * 60 * 1000,
  });
}

/** Отправка нового отзыва */
export function useCreateReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ patternId, ...body }: CreateReviewPayload) =>
      sendJson<PatternReview>(
        "POST",
        `/api/patterns/${patternId}/reviews`,
        "Не удалось отправить отзыв",
        body,
      ),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: reviewKeys.byPattern(variables.patternId),
      });
      queryClient.invalidateQueries({
        queryKey: reviewKeys.mine(),
      });
    },
  });
}
