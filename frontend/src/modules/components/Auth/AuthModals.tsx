import React from "react";
import { LoginModal } from "./LoginModal";
import { RegisterModal } from "./RegisterModal";
import { useAuthModalStore } from "@/store/authModalStore";
import { useSetCurrentUser, type User } from "@/api/auth.ts";

export const AuthModals: React.FC = () => {
  const modal = useAuthModalStore((s) => s.modal);
  const onSuccess = useAuthModalStore((s) => s.onSuccess);
  const { openLogin, openRegister, close } = useAuthModalStore.getState();
 const setUser = useSetCurrentUser();

  // Важно: модалки вызывают onClose() ПЕРЕД onLoginSuccess(), а close() обнуляет
  // onSuccess в сторе. Поэтому берём onSuccess из замыкания рендера (см. выше).
  const handleSuccess = (user: User) => {
    setUser(user);
    onSuccess?.();
  };

  return (
    <>
      <LoginModal
        isOpen={modal === "login"}
        onClose={close}
        onSwitchToRegister={() => openRegister()}
        onForgotPassword={() => {
          /* TODO: ваш showNotification / переход на сброс пароля */
        }}
        onLoginSuccess={handleSuccess}
      />
      <RegisterModal
        isOpen={modal === "register"}
        onClose={close}
        onSwitchToLogin={() => openLogin()}
        onRegisterSuccess={handleSuccess}
      />
    </>
  );
};