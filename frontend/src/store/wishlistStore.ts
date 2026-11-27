import { create } from "zustand";
import type { CatalogPatternItem } from "@/api/patterns.ts";
import { findCachedPatternById } from "@/api/patterns.ts";
import { getPatternImages } from "@/utils/patternImages.ts";
import {
  fetchWishlist,
  toggleWishlist as apiToggleWishlist,
  removeFromWishlist as apiRemoveFromWishlist,
  getGuestWishlist,
  setGuestWishlist,
  getRemovedGuestWishlist,
  clearRemovedGuestWishlist,
  toggleGuestWishlist,
  removeFromGuestWishlist,
  syncGuestWishlistWithDatabase,
} from "@/api/wishlist.ts";
import { getStoredUser, type User } from "@/api/auth.ts";
import { useNotificationStore } from "./notificationStore.ts";

export interface WishlistState {
  wishlist: CatalogPatternItem[];
  isWishlistLoading: boolean;

  // Getters / Actions
  isFavorite: (id: number) => boolean;
  refreshWishlist: () => Promise<void>;
  toggleWishlist: (
    patternId: number,
    customPayload?: Partial<CatalogPatternItem>,
  ) => Promise<void>;
  removeFromWishlist: (patternId: number) => Promise<void>;
  syncOnAuthChange: (
    currentUser: User | null,
    prevUser: User | null,
  ) => Promise<void>;
  setWishlist: (items: CatalogPatternItem[]) => void;
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  wishlist: typeof window !== "undefined" && !getStoredUser() ? getGuestWishlist() : [],
  isWishlistLoading: false,

  isFavorite: (id: number) => {
    return get().wishlist.some((item) => item.id === id);
  },

  setWishlist: (items: CatalogPatternItem[]) => {
    set({ wishlist: items });
  },

  refreshWishlist: async () => {
    try {
      set({ isWishlistLoading: true });
      const data = await fetchWishlist();
      set({ wishlist: data.items || [] });
    } catch (err) {
      console.error("Ошибка загрузки избранного из БД:", err);
    } finally {
      set({ isWishlistLoading: false });
    }
  },

  toggleWishlist: async (patternId: number, customPayload?: Partial<CatalogPatternItem>) => {
    const cached = findCachedPatternById(patternId);
    const price = customPayload?.price ?? cached?.price ?? 490;
    const numPrice = typeof price === "number" ? price : parseInt(String(price), 10) || 490;
    const autoImgs = getPatternImages(patternId);
    const mainImage = customPayload?.image || cached?.image || autoImgs[0] || "";

    const payload: CatalogPatternItem = {
      id: patternId,
      title: customPayload?.title || cached?.title || `Выкройка #${patternId}`,
      doll: customPayload?.doll || cached?.doll || "Барби",
      price: numPrice,
      image: mainImage,
      images: customPayload?.images || cached?.images || (autoImgs.length > 0 ? autoImgs : [mainImage]),
      dolls: customPayload?.dolls || cached?.dolls || [],
    };

    const currentUser = getStoredUser();
    const showNotification = useNotificationStore.getState().showNotification;

    // 1. Для гостя — сохраняем в localStorage
    if (!currentUser) {
      const res = toggleGuestWishlist(payload);
      set({ wishlist: res.items });
      if (res.inWishlist) {
        showNotification("Выкройка добавлена в избранное. Войдите в аккаунт, чтобы не потерять подборку.");
      } else {
        showNotification("Выкройка удалена из избранного");
      }
      return;
    }

    // 2. Для авторизованного пользователя — сохраняем в БД
    try {
      const res = await apiToggleWishlist(patternId, payload);
      set({ wishlist: res.wishlist.items });
      showNotification(res.message);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Не удалось обновить избранное";
      showNotification(msg);
    }
  },

  removeFromWishlist: async (patternId: number) => {
    const currentUser = getStoredUser();
    const showNotification = useNotificationStore.getState().showNotification;

    if (!currentUser) {
      const updated = removeFromGuestWishlist(patternId);
      set({ wishlist: updated });
      showNotification("Выкройка удалена из избранного");
      return;
    }

    try {
      const res = await apiRemoveFromWishlist(patternId);
      set({ wishlist: res.items });
      showNotification("Выкройка удалена из избранного");
    } catch {
      showNotification("Не удалось удалить выкройку из избранного");
    }
  },

  syncOnAuthChange: async (currentUser: User | null, prevUser: User | null) => {
    const showNotification = useNotificationStore.getState().showNotification;

    // Выход из аккаунта — сохраняем текущий список в гостевой
    if (prevUser && !currentUser) {
      setGuestWishlist(get().wishlist);
      clearRemovedGuestWishlist();
      return;
    }

    // Вход в аккаунт — синхронизация с БД
    if (currentUser) {
      const guestItems = getGuestWishlist();
      const removedIds = getRemovedGuestWishlist();

      if (guestItems.length > 0 || removedIds.length > 0) {
        try {
          const synced = await syncGuestWishlistWithDatabase(guestItems, removedIds);
          set({ wishlist: synced.items || [] });
          showNotification(`Добро пожаловать, ${currentUser.name}! Избранное синхронизировано с вашим аккаунтом.`);
        } catch {
          try {
            const data = await fetchWishlist();
            set({ wishlist: data.items || [] });
          } catch {
            // ignore
          }
        }
      } else {
        try {
          const data = await fetchWishlist();
          set({ wishlist: data.items || [] });
        } catch (err) {
          console.error("Ошибка загрузки избранного из БД:", err);
        }
      }
    }
  },
}));
