import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  type User,
  getStoredUser,
  fetchCurrentUser,
  logoutUser,
} from "@/api/auth.ts";
import { useNotification } from "./NotificationContext.ts";
import { AuthContext } from "./AuthContext.ts";
import { AUTH_MODAL } from "./constants.ts";
import type { AuthModal, PendingAction } from "./constants.ts";
import Spinner from "../components/Spinner.tsx";

export interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() =>
    getStoredUser(),
  );
  const [authModal, setAuthModal] = useState<AuthModal>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  // Состояние загрузки текущего пользователя
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { showNotification } = useNotification();

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;
    fetchCurrentUser({ signal })
      .then((verified) => {
        if (!signal.aborted) {
          setCurrentUser(verified);
        }
      })
      .catch(() => {
        // Игнорируем ошибки, пользователь останется null
      })
      .finally(() => {
        if (!signal.aborted) setIsLoading(false);
      });
    return () => {
      controller.abort();
    };
  }, []);


  const openLogin = useCallback((action?: PendingAction) => {
    if (action) {
      setPendingAction(action);
    }
    setAuthModal(AUTH_MODAL.LOGIN);
  }, []);


  const openRegister = useCallback((action?: PendingAction) => {
    if (action) {
      setPendingAction(action);
    }
    setAuthModal(AUTH_MODAL.REGISTER);
  }, []);


  const closeAuthModal = useCallback(() => {
    setAuthModal(null);
    setPendingAction(null);
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
      showNotification('Вы успешно вышли из аккаунта');
    } catch (err) {
      console.error(err);
      showNotification('Не удалось выйти из аккаунта');
    } finally {
      setCurrentUser(null);
    }
  }, [showNotification]);

  const handleLoginSuccess = useCallback((user: User) => {
    setCurrentUser(user);
  }, []);

  const handleRegisterSuccess = useCallback((user: User) => {
    setCurrentUser(user);
  }, []);

  // Мемоизируем объект value, чтобы провайдер не вызывал лишних ререндеров
  const value = useMemo(
    () => ({
      currentUser,
      isLoggedIn: Boolean(currentUser),
      authModal,
      pendingAction,
      openLogin,
      openRegister,
      closeAuthModal,
      setPendingAction,
      logout,
      handleLoginSuccess,
      handleRegisterSuccess,
    }),
    [
      currentUser,
      authModal,
      pendingAction,
      openLogin,
      openRegister,
      closeAuthModal,
      setPendingAction,
      logout,
      handleLoginSuccess,
      handleRegisterSuccess,
    ],
  );

  // Пока данные о пользователе загружаются, можно вернуть null (или спиннер)
  if (isLoading) {
    return <Spinner />; // показываем индикатор загрузки
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
