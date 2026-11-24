import { create } from "zustand";

export interface NotificationState {
  notification: string | null;
  showNotification: (msg: string) => void;
  hideNotification: () => void;
}

let notificationTimer: ReturnType<typeof setTimeout> | null = null;

export const useNotificationStore = create<NotificationState>((set) => ({
  notification: null,

  showNotification: (msg: string) => {
    if (notificationTimer !== null) {
      clearTimeout(notificationTimer);
    }
    set({ notification: msg });
    notificationTimer = setTimeout(() => {
      set({ notification: null });
      notificationTimer = null;
    }, 3000);
  },

  hideNotification: () => {
    if (notificationTimer !== null) {
      clearTimeout(notificationTimer);
      notificationTimer = null;
    }
    set({ notification: null });
  },
}));
