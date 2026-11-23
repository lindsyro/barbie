import React, { useState, useEffect, useCallback, useMemo } from "react";
import type { CartItemType } from "@/pages/Cart/types.ts";
import { findCachedPatternByTitle } from "@/api/patterns.ts";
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
      const pTitles = new Set(items.map((it) => it.pattern.title.trim().toLowerCase()));
      setCart((prev) =>
        prev.filter(
          (it) => !pIds.has(it.id) && !pTitles.has(it.title.trim().toLowerCase()),
        ),
      );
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
        const pTitles = new Set(items.map((it) => it.pattern.title.trim().toLowerCase()));
        setCart((prev) =>
          prev.filter(
            (it) => !pIds.has(it.id) && !pTitles.has(it.title.trim().toLowerCase()),
          ),
        );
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

  const purchasedTitlesSet = useMemo(
    () => new Set(purchasedItems.map((it) => it.pattern.title.trim().toLowerCase())),
    [purchasedItems],
  );

  const isPurchased = useCallback(
    (idOrTitle: number | string) => {
      if (typeof idOrTitle === "number") {
        return purchasedIdsSet.has(idOrTitle);
      }
      return purchasedTitlesSet.has(idOrTitle.trim().toLowerCase());
    },
    [purchasedIdsSet, purchasedTitlesSet],
  );

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (err) {
      console.error("Ошибка сохранения корзины в localStorage:", err);
    }
  }, [cart]);

  const cartTitlesSet = useMemo(
    () => new Set(cart.map((it) => it.title)),
    [cart],
  );

  const isInCart = useCallback(
    (title: string) => cartTitlesSet.has(title),
    [cartTitlesSet],
  );

  const addToCart = useCallback(
    (itemOrTitle: string | AddToCartPayload) => {
      const title =
        typeof itemOrTitle === "string" ? itemOrTitle : itemOrTitle.title;

      const alreadyInCart = cart.some((it) => it.title === title);
      if (alreadyInCart) {
        setCart((prev) => prev.filter((it) => it.title !== title));
        showNotification(`Выкройка «${title}» удалена из корзины`);
        return;
      }

      if (typeof itemOrTitle === "object" && itemOrTitle.id && isPurchased(itemOrTitle.id)) {
        showNotification(`Выкройка «${title}» уже куплена и доступна в личном кабинете`);
        return;
      }

      if (isPurchased(title)) {
        showNotification(`Выкройка «${title}» уже куплена и доступна в личном кабинете`);
        return;
      }

      const explicitItem =
        typeof itemOrTitle === "object" ? itemOrTitle : undefined;
      const cached = findCachedPatternByTitle(title);

      const price = explicitItem?.price ?? cached?.price ?? 490;
      const numPrice =
        typeof price === "number"
          ? price
          : parseInt(String(price), 10) || 490;

      const id = explicitItem?.id ?? cached?.id ?? Date.now();
      const doll = explicitItem?.doll ?? cached?.doll ?? "Барби";
      const image =
        explicitItem?.image ||
        cached?.image ||
        (id ? getPatternImages(id)[0] : "") ||
        "";

      const newItem: CartItemType = {
        id,
        title,
        doll,
        price: numPrice,
        priceFormatted: `${numPrice} ₽`,
        image,
        tag: explicitItem?.tag || "Выкройка",
        format: explicitItem?.format || "PDF (А4 + инструкции)",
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
        const existingTitles = new Set(prev.map((it) => it.title));
        const newItems: CartItemType[] = [];

        for (const item of items) {
          const isItemPurchased =
            (item.id && isPurchased(item.id)) || isPurchased(item.title);

          if (!existingTitles.has(item.title) && !isItemPurchased) {
            const numPrice =
              typeof item.price === "number"
                ? item.price
                : parseInt(String(item.price || 490), 10) || 490;

            newItems.push({
              id: item.id || Date.now() + Math.random(),
              title: item.title,
              doll: item.doll || "Барби",
              price: numPrice,
              priceFormatted: `${numPrice} ₽`,
              image:
                item.image ||
                (item.id ? getPatternImages(item.id)[0] : "") ||
                "",
              tag: item.tag || "Выкройка",
              format: item.format || "PDF (А4 + инструкции)",
            });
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
        cartTitlesSet,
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
