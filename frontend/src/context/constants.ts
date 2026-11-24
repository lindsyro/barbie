// Константы и типы, используемые в AuthContext и AuthProvider

export const AUTH_MODAL = {
  LOGIN: "login",
  REGISTER: "register",
} as const;

export const PENDING_ACTION = {
  CART: "cart",
  WISHLIST: "wishlist",
} as const;

export type AuthModal = typeof AUTH_MODAL[keyof typeof AUTH_MODAL] | null;
export type PendingAction = typeof PENDING_ACTION[keyof typeof PENDING_ACTION] | null;
