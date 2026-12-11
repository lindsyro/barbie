import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { getJson, sendJson } from "./http.ts";
import { useMemo } from "react";
import type { PatternItem } from "@shared/types/patterns.d.ts";
import { usePatterns } from "./patterns.ts";

interface Labels {
  load: string;
  add: string;
  remove: string;
}

interface ToggleWishlistResponse {
  message?: string;
  inWishlist?: boolean;
  wishlist?: number[];
}

/**
 * Приводит ответ сервера к списку id.
 * /api/wishlist отдаёт number[], /api/cart отдаёт { itemsCount, items: [{ patternId }] }.
 */
function normalizeIds(data: unknown): number[] {
  if (Array.isArray(data)) return data as number[];
  const items = (data as { items?: { patternId: number }[] } | null)?.items;
  return Array.isArray(items) ? items.map((i) => i.patternId) : [];
}

function createIdList(resource: "cart" | "wishlist", labels: Labels) {
  const path = `/api/${resource}`;
  const keys = { all: [resource] as const };

  const listQueryOptions = () =>
    queryOptions({
      queryKey: keys.all,
      queryFn: async ({ signal }) =>
        normalizeIds(await getJson<unknown>(path, labels.load, signal)),
      staleTime: 60 * 1000,
    });

  /** Все id выкроек в списке */
  function useIds() {
    return useQuery(listQueryOptions());
  }

  /**
   * Есть ли выкройка в списке. Компонент перерисовывается только когда
   * меняется именно этот ответ (true/false), а не весь список.
   */
  function useHas(patternId: number): boolean {
    const { data } = useQuery({
      ...listQueryOptions(),
      select: (ids) => (Array.isArray(ids) ? ids.includes(patternId) : false),
    });
    return data === true;
  }

  /** Добавление и удаление с мгновенным обновлением интерфейса (откат при ошибке) */
  function useMutate(mode: "add" | "remove") {
    const queryClient = useQueryClient();

    return useMutation({
      mutationFn: (patternId: number) =>
        mode === "add"
          ? sendJson("POST", path, labels.add, { patternId })
          : sendJson("DELETE", `${path}/${patternId}`, labels.remove),

      onMutate: async (patternId) => {
        await queryClient.cancelQueries({ queryKey: keys.all });
        const previous = queryClient.getQueryData<number[]>(keys.all);

        queryClient.setQueryData<number[]>(keys.all, (old = []) => {
          const base = Array.isArray(old) ? old : [];
          return mode === "add"
            ? base.includes(patternId)
              ? base
              : [...base, patternId]
            : base.filter((id) => id !== patternId);
        });

        return { previous };
      },

      onError: (_error, _patternId, context) => {
        if (context?.previous) {
          queryClient.setQueryData(keys.all, context.previous);
        }
      },

      onSettled: () => queryClient.invalidateQueries({ queryKey: cartKeys.all }),
    });
  }

  const useAdd = () => useMutate("add");
  const useRemove = () => useMutate("remove");

  return { keys, listQueryOptions, useIds, useHas, useAdd, useRemove };
}

/* -------------------------------------------------------------------------- */
/* Корзина                                                                    */
/* -------------------------------------------------------------------------- */

const cart = createIdList("cart", {
  load: "Ошибка загрузки корзины",
  add: "Ошибка добавления в корзину",
  remove: "Ошибка удаления из корзины",
});

export const cartKeys = cart.keys;
export const useCartIds = cart.useIds;
export const useIsInCart = cart.useHas;
export const useAddToCart = cart.useAdd;
export const useRemoveFromCart = cart.useRemove;

/* -------------------------------------------------------------------------- */
/* Избранное (/api/wishlist/toggle)                                           */
/* -------------------------------------------------------------------------- */

const wishlist = createIdList("wishlist", {
  load: "Ошибка загрузки избранного",
  add: "Ошибка добавления в избранное",
  remove: "Ошибка удаления из избранного",
});

export const wishlistKeys = wishlist.keys;
export const useWishlistIds = wishlist.useIds;
export const useIsInWishlist = wishlist.useHas;

export function useToggleWishlist() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (patternId: number) =>
      sendJson<ToggleWishlistResponse>(
        "POST",
        "/api/wishlist/toggle",
        "Ошибка обновления избранного",
        { patternId },
      ),

    onMutate: async (patternId) => {
      await queryClient.cancelQueries({ queryKey: wishlistKeys.all });
      const previous = queryClient.getQueryData<number[]>(wishlistKeys.all);

      queryClient.setQueryData<number[]>(wishlistKeys.all, (old = []) => {
        const current = Array.isArray(old) ? old : [];
        return current.includes(patternId)
          ? current.filter((id) => id !== patternId)
          : [...current, patternId];
      });

      return { previous };
    },

    onSuccess: (data) => {
      if (Array.isArray(data?.wishlist)) {
        queryClient.setQueryData<number[]>(wishlistKeys.all, data.wishlist);
      }
    },

    onError: (_error, _patternId, context) => {
      if (context?.previous) {
        queryClient.setQueryData(wishlistKeys.all, context.previous);
      }
    },

    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: wishlistKeys.all }),
  });
}

/* -------------------------------------------------------------------------- */
/* Выкройки по списку id (общая часть для избранного и корзины)               */
/* -------------------------------------------------------------------------- */

interface IdsQuery {
  data: number[] | undefined;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
}

/** Склеивает список id с каталогом выкроек, сохраняя порядок id */
function usePatternsByIds(idsQuery: IdsQuery) {
  const {
    data: patterns = [],
    isLoading: isPatternsLoading,
    isError: isPatternsError,
    error: patternsError,
  } = usePatterns();

  const {
    data: ids = [],
    isLoading: isIdsLoading,
    isError: isIdsError,
    error: idsError,
  } = idsQuery;

  const items = useMemo<PatternItem[]>(() => {
    if (!Array.isArray(patterns) || !Array.isArray(ids) || ids.length === 0) {
      return [];
    }

    const byId = new Map<number, PatternItem>();
    for (const pattern of patterns) {
      byId.set(pattern.id, pattern);
    }

    return ids
      .map((id) => byId.get(id))
      .filter((pattern): pattern is PatternItem => Boolean(pattern));
  }, [patterns, ids]);

  return {
    items,
    isLoading: isPatternsLoading || isIdsLoading,
    isError: isPatternsError || isIdsError,
    error: patternsError ?? idsError ?? null,
  };
}

/** Все объекты выкроек из избранного в порядке ID из /api/wishlist */
export function useWishlistPatterns() {
  return usePatternsByIds(useWishlistIds());
}

/** Все объекты выкроек из корзины в порядке ID из /api/cart */
export function useCartPatterns() {
  return usePatternsByIds(useCartIds());
}

/** Очистка корзины целиком (DELETE /api/cart) с мгновенным обновлением и откатом при ошибке */
export function useClearCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => sendJson("DELETE", "/api/cart", "Ошибка очистки корзины"),

    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: cartKeys.all });
      const previous = queryClient.getQueryData<number[]>(cartKeys.all);
      queryClient.setQueryData<number[]>(cartKeys.all, []);
      return { previous };
    },

    onError: (_error, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(cartKeys.all, context.previous);
      }
    },

    onSettled: () => queryClient.invalidateQueries({ queryKey: cartKeys.all }),
  });
}
