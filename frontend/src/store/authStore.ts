import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { fetchCurrentUser, logoutUser, type User } from "@/api/auth.ts";
import { useNotificationStore } from "./notificationStore.ts";

export interface AuthState {
  /** Текущий пользователь (null – гость) */
  currentUser: User | null;
  /** Открытый модальный диалог: "login" | "register" | null */
  authModal: "login" | "register" | null;
  /** Действие, которое нужно выполнить после входа ("cart", "wishlist" или null) */
  pendingAction: string | null;

  // Actions
  fetchCurrentUser: () => Promise<void>;
  openLogin: (action?: string) => void;
  openRegister: (action?: string) => void;
  closeAuthModal: () => void;
  logout: () => Promise<void>;
  handleLoginSuccess: (user: User) => void;
  handleRegisterSuccess: (user: User) => void;
}

export const useAuthStore = create<AuthState>()(
  devtools(set => ({
    currentUser: null,
    authModal: null,
    pendingAction: null,

    async fetchCurrentUser() {
      try {
        const user = await fetchCurrentUser();
        set({ currentUser: user });
      } catch {
        set({ currentUser: null });
      }
    },

    openLogin(action) {
      set({ authModal: "login", pendingAction: action ?? null });
    },

    openRegister(action) {
      set({ authModal: "register", pendingAction: action ?? null });
    },

    closeAuthModal() {
      set({ authModal: null, pendingAction: null });
    },

    async logout() {
      const { showNotification } = useNotificationStore.getState();
      try {
        await logoutUser();
        showNotification("Вы успешно вышли из аккаунта");
      } catch {
        showNotification("Не удалось выйти из аккаунта");
      } finally {
        set({ currentUser: null });
      }
    },

    handleLoginSuccess(user) {
      set({ currentUser: user, authModal: null, pendingAction: null });
    },

    handleRegisterSuccess(user) {
      set({ currentUser: user, authModal: null, pendingAction: null });
    },
  }))
);
