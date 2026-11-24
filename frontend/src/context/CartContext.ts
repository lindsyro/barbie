import { createContext, useMemo } from "react";
import type { CartItemType } from "@/pages/Cart/types.ts";
import type { CatalogPatternItem } from "@/api/patterns.ts";
import { useCartStore, type AddToCartPayload } from "@/store/index.ts";

export type { AddToCartPayload };

export interface CartContextType {
  cart: CartItemType[];
  cartCount: number;
  cartIdsSet: Set<number>;
  purchasedIdsSet: Set<number>;
  isInCart: (id: number) => boolean;
  isPurchased: (id: number) => boolean;
  addToCart: (item: CatalogPatternItem | AddToCartPayload) => void;
  removeFromCart: (id: number) => void;
  clearCart: () => void;
  addAllToCart: (items: AddToCartPayload[]) => number;
  refreshPurchased: () => Promise<void>;
}

export const CartContext = createContext<CartContextType | null>(null);

/**
 * Хук для обратной совместимости с существующими компонентами.
 * Внутри использует Zustand-хранилище (useCartStore).
 */
export function useCart(): CartContextType {
  const cart = useCartStore((s) => s.cart);
  const purchased = useCartStore((s) => s.purchased);
  const addToCart = useCartStore((s) => s.addToCart);
  const removeFromCart = useCartStore((s) => s.removeFromCart);
  const clearCart = useCartStore((s) => s.clearCart);
  const addAllToCart = useCartStore((s) => s.addAllToCart);
  const refreshPurchased = useCartStore((s) => s.refreshPurchased);
  const isInCart = useCartStore((s) => s.isInCart);
  const isPurchased = useCartStore((s) => s.isPurchased);

  const cartIdsSet = useMemo(() => new Set(cart.map((it) => it.id)), [cart]);
  const purchasedIdsSet = useMemo(
    () => new Set(purchased.map((it) => it.pattern.id)),
    [purchased],
  );

  return {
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
  };
}
