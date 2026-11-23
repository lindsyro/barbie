import { createContext, useContext } from "react";
import type { CartItemType } from "@/pages/Cart/types.ts";

export interface AddToCartPayload {
  id?: number;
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
  cartTitlesSet: Set<string>;
  purchasedIdsSet: Set<number>;
  isInCart: (title: string) => boolean;
  isPurchased: (idOrTitle: number | string) => boolean;
  addToCart: (itemOrTitle: string | AddToCartPayload) => void;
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
