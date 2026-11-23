import { createContext, useContext } from "react";
import type { CartItemType } from "@/pages/Cart/types.ts";
import type { CatalogPatternItem } from "@/api/patterns.ts";

export interface AddToCartPayload {
  id: number;
  title: string;
  doll?: string;
  price?: number;
  image?: string;
  tag?: string;
  format?: string;
}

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

export function useCart(): CartContextType {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
