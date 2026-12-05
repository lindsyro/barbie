import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { getJson, sendJson } from "./http.ts";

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

function createIdList(resource: "cart" | "wishlist", labels: Labels) {
  const path = `/api/${resource}`;
  const keys = { all: [resource] as const };

  const listQueryOptions = () =>
    queryOptions({
      queryKey: keys.all,
      queryFn: ({ signal }) => getJson<number[]>(path, labels.load, signal),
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

      onSettled: () => queryClient.invalidateQueries({ queryKey: keys.all }),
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
