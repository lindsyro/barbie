import React, { useEffect } from "react";
import { useAuth } from "./AuthContext.ts";
import { useCartStore } from "@/store/index.ts";

export interface CartProviderProps {
  children: React.ReactNode;
}

/**
 * CartProvider: синхронизирует состояние авторизации пользователя с Zustand store.
 * Само состояние корзины теперь хранится в Zustand (useCartStore).
 */
export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
  const { currentUser } = useAuth();
  const refreshPurchased = useCartStore((s) => s.refreshPurchased);
  const resetPurchased = useCartStore((s) => s.resetPurchased);

  useEffect(() => {
    if (currentUser) {
      refreshPurchased();
    } else {
      resetPurchased();
    }
  }, [currentUser, refreshPurchased, resetPurchased]);

  return <>{children}</>;
};
