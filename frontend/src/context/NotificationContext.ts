import { createContext } from "react";
import { useNotificationStore } from "@/store/index.ts";

export interface NotificationContextType {
  notification: string | null;
  showNotification: (msg: string) => void;
}

export const NotificationContext =
  createContext<NotificationContextType | null>(null);

export function useNotification(): NotificationContextType {
  const notification = useNotificationStore((s) => s.notification);
  const showNotification = useNotificationStore((s) => s.showNotification);
  return { notification, showNotification };
}
