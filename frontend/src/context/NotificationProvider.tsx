import React from "react";

export interface NotificationProviderProps {
  children: React.ReactNode;
}

/**
 * Провайдер уведомлений.
 * Состояние перенесено в Zustand (useNotificationStore),
 * провайдер сохранён в дереве для обратной совместимости.
 */
export const NotificationProvider: React.FC<NotificationProviderProps> = ({
  children,
}) => {
  return <>{children}</>;
};
