import { create } from "zustand";

export type AuthModalType = "login" | "register" | null;

interface OpenOptions {
  /** Что выполнить после успешного входа/регистрации (например, добавить в избранное) */
  onSuccess?: () => void;
}

interface AuthModalState {
  modal: AuthModalType;
  onSuccess: (() => void) | null;
  openLogin: (opts?: OpenOptions) => void;
  openRegister: (opts?: OpenOptions) => void;
  close: () => void;
}

export const useAuthModalStore = create<AuthModalState>((set) => ({
  modal: null,
  onSuccess: null,
  // При переключении login <-> register отложенное действие сохраняется,
  // если новое не передано
  openLogin: (opts) =>
    set((s) => ({ modal: "login", onSuccess: opts?.onSuccess ?? s.onSuccess })),
  openRegister: (opts) =>
    set((s) => ({
      modal: "register",
      onSuccess: opts?.onSuccess ?? s.onSuccess,
    })),
  close: () => set({ modal: null, onSuccess: null }),
}));
