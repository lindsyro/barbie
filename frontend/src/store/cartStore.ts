import { create } from "zustand";
import { persist, type PersistStorage, type StorageValue } from "zustand/middleware";
import type { CartItemType } from "@/pages/Cart/types.ts";
import type { CatalogPatternItem } from "@/api/patterns.ts";
import { fetchPurchasedPatterns, type PurchasedPattern } from "@/api/orders.ts";
import { getPatternImages } from "@/utils/patternImages.ts";
import { useNotificationStore } from "./notificationStore.ts";

export interface AddToCartPayload {
  id: number;
  title: string;
  doll?: string;
  price?: number;
  image?: string;
  tag?: string;
  format?: string;
}

export function buildCartItem(
  item: CatalogPatternItem | AddToCartPayload,
  fallbackPrice = 450,
): CartItemType {
  const numPrice =
    typeof item.price === "number"
      ? item.price
      : parseInt(String(item.price || fallbackPrice), 10) || fallbackPrice;

  return {
    id: item.id,
    title: item.title,
    doll: "doll" in item && (item as any).doll ? (item as any).doll : "Барби",
    price: numPrice,
    priceFormatted: `${numPrice} ₽`,
    image: (item as any).image || getPatternImages(item.id)[0] || "",
    tag: "tag" in item && (item as any).tag ? (item as any).tag : "Выкройка",
    format:
      "format" in item && (item as any).format ? (item as any).format : "PDF (А4 + инструкции)",
  };
}

export interface CartPersistedState {
  cart: CartItemType[];
}

export interface CartStoreState {
  cart: CartItemType[];
  purchased: PurchasedPattern[];

  // Actions
  addToCart: (item: CatalogPatternItem | AddToCartPayload) => void;
  removeFromCart: (id: number) => void;
  clearCart: () => void;
  addAllToCart: (items: AddToCartPayload[]) => number;
  setPurchased: (items: PurchasedPattern[]) => void;
  refreshPurchased: () => Promise<void>;
  resetPurchased: () => void;

  // Getters
  isInCart: (id: number) => boolean;
  isPurchased: (id: number) => boolean;
}

const customCartStorage: PersistStorage<CartPersistedState> = {
  getItem: (name: string): StorageValue<CartPersistedState> | null => {
    if (typeof window === "undefined") return null;
    const raw = localStorage.getItem(name);
    if (!raw) return null;
    try {
      const data = JSON.parse(raw);
      // Поддержка существующего формата raw-массива из предыдущей версии
      if (Array.isArray(data)) {
        return { state: { cart: data }, version: 1 };
      }
      return data;
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: StorageValue<CartPersistedState>): void => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(name, JSON.stringify(value));
    } catch (err) {
      console.error("Failed to persist cart in localStorage:", err);
    }
  },
  removeItem: (name: string): void => {
    if (typeof window === "undefined") return;
    localStorage.removeItem(name);
  },
};

export const useCartStore = create<CartStoreState>()(
  persist(
    (set, get) => ({
      cart: [],
      purchased: [],

      isInCart: (id: number) => {
        return get().cart.some((item) => item.id === id);
      },

      isPurchased: (id: number) => {
        return get().purchased.some((item) => item.pattern.id === id);
      },

      addToCart: (item: CatalogPatternItem | AddToCartPayload) => {
        const { cart, purchased } = get();
        const showNotification = useNotificationStore.getState().showNotification;
        const id = item.id;
        const title = item.title;

        // Если товар уже в корзине — удаляем (toggle поведение)
        if (cart.some((it) => it.id === id)) {
          set({ cart: cart.filter((it) => it.id !== id) });
          showNotification(`Выкройка «${title}» удалена из корзины`);
          return;
        }

        // Если товар уже куплен пользователем
        if (purchased.some((p) => p.pattern.id === id)) {
          showNotification(`Выкройка «${title}» уже куплена и доступна в личном кабинете`);
          return;
        }

        const newItem = buildCartItem(item, 450);
        set({ cart: [...cart, newItem] });
        showNotification(`Выкройка «${title}» добавлена в корзину`);
      },

      removeFromCart: (id: number) => {
        set((state) => ({ cart: state.cart.filter((item) => item.id !== id) }));
        useNotificationStore.getState().showNotification("Выкройка удалена из корзины");
      },

      clearCart: () => {
        set({ cart: [] });
        useNotificationStore.getState().showNotification("Корзина очищена");
      },

      addAllToCart: (items: AddToCartPayload[]) => {
        if (items.length === 0) return 0;
        const { cart, purchased } = get();
        const showNotification = useNotificationStore.getState().showNotification;

        const existingIds = new Set(cart.map((it) => it.id));
        const purchasedIds = new Set(purchased.map((p) => p.pattern.id));
        const newItems: CartItemType[] = [];
        let added = 0;

        for (const item of items) {
          if (!existingIds.has(item.id) && !purchasedIds.has(item.id)) {
            newItems.push(buildCartItem(item, 490));
            existingIds.add(item.id);
            added++;
          }
        }

        if (newItems.length > 0) {
          set({ cart: [...cart, ...newItems] });
        }

        if (added > 0) {
          showNotification(`Добавлено в корзину: ${added} выкройки(ек)`);
        } else {
          showNotification("Все выбранные выкройки уже в корзине или куплены вами");
        }

        return added;
      },

      setPurchased: (items: PurchasedPattern[]) => {
        const purchasedIds = new Set(items.map((p) => p.pattern.id));
        set((state) => ({
          purchased: items,
          // Удаляем купленные выкройки из корзины
          cart: state.cart.filter((item) => !purchasedIds.has(item.id)),
        }));
      },

      refreshPurchased: async () => {
        try {
          const data = await fetchPurchasedPatterns();
          get().setPurchased(data.items || []);
        } catch {
          // ignore
        }
      },

      resetPurchased: () => {
        set({ purchased: [] });
      },
    }),
    {
      name: "goose_cart",
      storage: customCartStorage,
      partialize: (state) => ({ cart: state.cart }),
      version: 1,
    }
  )
);
