// cartReducer.ts
// Центральный редуктор для управления состоянием CartProvider.
// В этом файле описаны типы состояния, действия и чистая функция‑редуктор.
// Позволяет unit‑тестировать логику корзины независимо от React.

import type { CartItemType } from "@/pages/Cart/types.ts";
import type { PurchasedPattern } from "@/api/orders.ts";

/** Состояние, хранящееся в CartProvider */
export interface CartState {
  /** Товары, находящиеся в корзине */
  cart: CartItemType[];
  /** Купленные выкройки (только для чтения UI) */
  purchased: PurchasedPattern[];
}

/** Типы действий для редуктора */
export type CartAction =
  | { type: "SET_CART"; payload: CartItemType[] }
  | { type: "SET_PURCHASED"; payload: PurchasedPattern[] }
  | { type: "ADD_ITEM"; payload: CartItemType }
  | { type: "REMOVE_ITEM"; payload: number } // id
  | { type: "CLEAR_CART" }
  | { type: "RESET_ON_LOGOUT" };

/** Чистый редуктор */
export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "SET_CART":
      return { ...state, cart: action.payload };
    case "SET_PURCHASED": {
      // При получении списка купленных выкроек обновляем purchased и удаляем их из корзины
      const purchasedIds = new Set(action.payload.map((p) => p.pattern.id));
      return {
        ...state,
        purchased: action.payload,
        cart: state.cart.filter((item) => !purchasedIds.has(item.id)),
      };
    }
    case "ADD_ITEM": {
      // Предотвращаем дублирование товаров
      if (state.cart.some((it) => it.id === action.payload.id)) {
        return state;
      }
      return { ...state, cart: [...state.cart, action.payload] };
    }
    case "REMOVE_ITEM": {
      return { ...state, cart: state.cart.filter((it) => it.id !== action.payload) };
    }
    case "CLEAR_CART":
      return { ...state, cart: [] };
    case "RESET_ON_LOGOUT":
      // При выходе пользователя очищаем список купленных, оставляя корзину
      return { ...state, purchased: [] };
    default:
      return state;
  }
}

/** Хелпер для загрузки корзины из localStorage */
export const CART_STORAGE_KEY = "goose_cart";
export function loadStoredCart(): CartItemType[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartItemType[]) : [];
  } catch {
    return [];
  }
}

/** Хелпер для сохранения корзины в localStorage */
export function persistCart(cart: CartItemType[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (err) {
    console.error("Ошибка сохранения корзины в localStorage:", err);
  }
}
