import React, { useState, useEffect, useCallback, useMemo } from "react";
import type { CartItemType } from "@/pages/Cart/types.ts";
import type { CatalogPatternItem } from "@/api/patterns.ts";
import { fetchPurchasedPatterns, type PurchasedPattern } from "@/api/orders.ts";
import { getPatternImages } from "@/utils/patternImages.ts";
import {
  CartContext,
  type AddToCartPayload,
} from "./CartContext.ts";
import { useAuth } from "./AuthContext.ts";
import { useNotification } from "./NotificationContext.ts";

const CART_STORAGE_KEY = "goose_cart";

function getStoredCart(): CartItemType[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartItemType[]) : [];
  } catch {
    return [];
  }
}

export interface CartProviderProps {
  children: React.ReactNode;
}

export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
  const { currentUser } = useAuth();
  const { showNotification } = useNotification();
  const [cart, setCart] = useState<CartItemType[]>(() => getStoredCart());
  const [purchasedItems, setPurchasedItems] = useState<PurchasedPattern[]>([]);

  const refreshPurchased = useCallback(async () => {
    if (!currentUser) {
      setPurchasedItems([]);
      return;
    }
    try {
      const data = await fetchPurchasedPatterns();
      const items = data.items || [];
      setPurchasedItems(items);
      const pIds = new Set(items.map((it) => it.pattern.id));
      setCart((prev) => prev.filter((it) => !pIds.has(it.id)));
    } catch {
      // ignore
    }
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) {
      return;
    }
    let ignore = false;
    fetchPurchasedPatterns().then((data) => {
      if (!ignore) {
        const items = data.items || [];
        setPurchasedItems(items);
        const pIds = new Set(items.map((it) => it.pattern.id));
        setCart((prev) => prev.filter((it) => !pIds.has(it.id)));
      }
    });
    return () => {
      ignore = true;
    };
  }, [currentUser]);

  const purchasedIdsSet = useMemo(
    () => new Set(purchasedItems.map((it) => it.pattern.id)),
    [purchasedItems],
  );

  const isPurchased = useCallback(
    (id: number) => purchasedIdsSet.has(id),
    [purchasedIdsSet],
  );

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (err) {
      console.error("Ошибка сохранения корзины в localStorage:", err);
    }
  }, [cart]);

  const cartIdsSet = useMemo(
    () => new Set(cart.map((it) => it.id)),
    [cart],
  );

  const isInCart = useCallback(
    (id: number) => cartIdsSet.has(id),
    [cartIdsSet],
  );

  const addToCart = useCallback(
    (item: CatalogPatternItem | AddToCartPayload) => {
      const id = item.id;
      const title = item.title;

      const alreadyInCart = cart.some((it) => it.id === id);
      if (alreadyInCart) {
        setCart((prev) => prev.filter((it) => it.id !== id));
        showNotification(`Выкройка «${title}» удалена из корзины`);
        return;
      }

      if (isPurchased(id)) {
        showNotification(`Выкройка «${title}» уже куплена и доступна в личном кабинете`);
        return;
      }

      const numPrice =
        typeof item.price === "number"
          ? item.price
          : parseInt(String(item.price || 450), 10) || 450;

      const doll = item.doll || "Барби";
      const image = item.image || getPatternImages(id)[0] || "";

      const newItem: CartItemType = {
        id,
        title,
        doll,
        price: numPrice,
        priceFormatted: `${numPrice} ₽`,
        image,
        tag: ("tag" in item && item.tag) ? item.tag : "Выкройка",
        format: ("format" in item && item.format) ? item.format : "PDF (А4 + инструкции)",
      };

      setCart((prev) => [...prev, newItem]);
      showNotification(`Выкройка «${title}» добавлена в корзину`);
    },
    [cart, isPurchased, showNotification],
  );

  const removeFromCart = useCallback(
    (id: number) => {
      setCart((prev) => prev.filter((it) => it.id !== id));
      showNotification("Выкройка удалена из корзины");
    },
    [showNotification],
  );

  const clearCart = useCallback(() => {
    setCart([]);
    showNotification("Корзина очищена");
  }, [showNotification]);

  const addAllToCart = useCallback(
    (items: AddToCartPayload[]) => {
      if (items.length === 0) return 0;
      let added = 0;
      setCart((prev) => {
        const existingIds = new Set(prev.map((it) => it.id));
        const newItems: CartItemType[] = [];

        for (const item of items) {
          if (!existingIds.has(item.id) && !isPurchased(item.id)) {
            const numPrice =
              typeof item.price === "number"
                ? item.price
                : parseInt(String(item.price || 490), 10) || 490;

            newItems.push({
              id: item.id,
              title: item.title,
              doll: item.doll || "Барби",
              price: numPrice,
              priceFormatted: `${numPrice} ₽`,
              image:
                item.image ||
                getPatternImages(item.id)[0] ||
                "",
              tag: item.tag || "Выкройка",
              format: item.format || "PDF (А4 + инструкции)",
            });
            existingIds.add(item.id);
            added++;
          }
        }
        return [...prev, ...newItems];
      });

      if (added > 0) {
        showNotification(`Добавлено в корзину: ${added} выкройки(ек)`);
      } else {
        showNotification("Все выбранные выкройки уже в корзине или куплены вами");
      }
      return added;
    },
    [isPurchased, showNotification],
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount: cart.length,
        cartIdsSet,
        purchasedIdsSet,
        isInCart,
        isPurchased,
        addToCart,
        removeFromCart,
        clearCart,
        addAllToCart,
        refreshPurchased,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
