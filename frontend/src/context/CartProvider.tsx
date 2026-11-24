import React, { useEffect, useCallback, useMemo, useRef, useReducer } from "react";
import type { CartItemType } from "@/pages/Cart/types.ts";
import type { CatalogPatternItem } from "@/api/patterns.ts";
import { fetchPurchasedPatterns, type PurchasedPattern } from "@/api/orders.ts";
import { getPatternImages } from "@/utils/patternImages.ts";

import { CartContext, type AddToCartPayload } from "./CartContext.ts";
import { useAuth } from "./AuthContext.ts";
import { useNotification } from "./NotificationContext.ts";
import { cartReducer, loadStoredCart, persistCart } from "./cartReducer.ts";

// Helper: формирует объект CartItemType из паттерна или payload
function buildCartItem(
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

export interface CartProviderProps {
  children: React.ReactNode;
}

export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
  const { currentUser } = useAuth();
  const { showNotification } = useNotification();

  // Инициализировать состояние редуктора из localStorage
  const [state, dispatch] = useReducer(cartReducer, {
    cart: loadStoredCart(),
    purchased: [],
  });

  const { cart, purchased } = state;

  /** Применить данные о купленных: сохранить паттерны; удаление из корзины выполнено в редукторе */
  const applyPurchasedData = useCallback((items: PurchasedPattern[]) => {
    dispatch({ type: "SET_PURCHASED", payload: items });
  }, []);

  const refreshPurchased = useCallback(async () => {
    if (!currentUser) {
      dispatch({ type: "SET_PURCHASED", payload: [] });
      return;
    }
    try {
      const data = await fetchPurchasedPatterns();
      applyPurchasedData(data.items || []);
    } catch {
      // ignore
    }
  }, [currentUser, applyPurchasedData]);

  // Загрузить данные о купленных при смене статуса входа/выхода
  useEffect(() => {
    if (!currentUser) {
      dispatch({ type: "SET_PURCHASED", payload: [] });
      return;
    }
    let ignore = false;
    fetchPurchasedPatterns()
      .then((data) => {
        if (!ignore) {
          applyPurchasedData(data.items || []);
        }
      })
      .catch(() => {
        // ignore
      });
    return () => {
      ignore = true;
    };
  }, [currentUser, applyPurchasedData]);

  // Сохранять корзину в localStorage при изменении
  useEffect(() => {
    persistCart(cart);
  }, [cart]);

  const purchasedIdsSet = useMemo(() => new Set(purchased.map((it) => it.pattern.id)), [purchased]);
  const isPurchased = useCallback((id: number) => purchasedIdsSet.has(id), [purchasedIdsSet]);

  const cartIdsSet = useMemo(() => new Set(cart.map((it) => it.id)), [cart]);
  const cartIdsRef = useRef(cartIdsSet);
  useEffect(() => {
    cartIdsRef.current = cartIdsSet;
  }, [cartIdsSet]);
  const isInCart = useCallback((id: number) => cartIdsSet.has(id), [cartIdsSet]);

  const addToCart = useCallback(
    (item: CatalogPatternItem | AddToCartPayload) => {
      const id = item.id;
      const title = item.title;
      if (cartIdsRef.current.has(id)) {
        dispatch({ type: "REMOVE_ITEM", payload: id });
        showNotification(`Выкройка «${title}» удалена из корзины`);
        return;
      }
      if (isPurchased(id)) {
        showNotification(`Выкройка «${title}» уже куплена и доступна в личном кабинете`);
        return;
      }
      const newItem = buildCartItem(item, 450);
      dispatch({ type: "ADD_ITEM", payload: newItem });
      showNotification(`Выкройка «${title}» добавлена в корзину`);
    },
    [isPurchased, showNotification]
  );

  const removeFromCart = useCallback(
    (id: number) => {
      dispatch({ type: "REMOVE_ITEM", payload: id });
      showNotification("Выкройка удалена из корзины");
    },
    [showNotification]
  );

  const clearCart = useCallback(() => {
    dispatch({ type: "CLEAR_CART" });
    showNotification("Корзина очищена");
  }, [showNotification]);

  const addAllToCart = useCallback(
    (items: AddToCartPayload[]) => {
      if (items.length === 0) return 0;
      let added = 0;
      dispatch({
        type: "SET_CART",
        payload: (() => {
          const existingIds = new Set(cart.map((it) => it.id));
          const newItems: CartItemType[] = [];
          for (const item of items) {
            if (!existingIds.has(item.id) && !isPurchased(item.id)) {
              newItems.push(buildCartItem(item, 490));
              existingIds.add(item.id);
              added++;
            }
          }
          return [...cart, ...newItems];
        })(),
      });
      if (added > 0) {
        showNotification(`Добавлено в корзину: ${added} выкройки(ек)`);
      } else {
        showNotification("Все выбранные выкройки уже в корзине или куплены вами");
      }
      return added;
    },
    [isPurchased, showNotification, cart]
  );

  const contextValue = useMemo(
    () => ({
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
    }),
    [cart, cartIdsSet, purchasedIdsSet, isInCart, isPurchased, addToCart, removeFromCart, clearCart, addAllToCart, refreshPurchased]
  );

  return (
    <CartContext.Provider value={contextValue}>
      {children}
    </CartContext.Provider>
  );
};
