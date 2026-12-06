import type { MouseEvent } from "react";
import { UserIcon, LogoutIcon } from "@/modules/components/icons";
import { useCurrentUser, useLogout } from "@/api/auth";
import { useAuthModalStore } from "@/store/authModalStore";

interface HeaderAuthProps {
  /** Необязательно: по умолчанию открывается окно входа через стор */
  onOpenAuthModal?: () => void;
  /** Действие по клику на имя, когда пользователь уже вошёл */
  onProfileClick?: () => void;
}

export const HeaderAuth = ({
  onOpenAuthModal,
  onProfileClick,
}: HeaderAuthProps) => {
  const { data: user } = useCurrentUser();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();
  const openLogin = useAuthModalStore((s) => s.openLogin);

  const isLoggedIn = Boolean(user);
  const displayName = user?.name?.trim() || "Кабинет";

  const handleAuthClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (isLoggedIn) {
      onProfileClick?.();
      return;
    }
    if (onOpenAuthModal) onOpenAuthModal();
    else openLogin();
  };

  const handleLogoutClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (isLoggingOut) return;
    logout();
  };

  if (!isLoggedIn) {
    return (
      <button
        type="button"
        className="header__auth-btn"
        onClick={handleAuthClick}
        aria-label="Вход или регистрация"
      >
        <UserIcon className="header__auth-icon" size={18} strokeWidth={1.8} />
        <span className="header__auth-text">Вход/Регистрация</span>
      </button>
    );
  }

  return (
    <div className="header__user-wrapper">
      <button
        type="button"
        className="header__auth-btn"
        onClick={handleAuthClick}
        aria-label={`Личный кабинет: ${displayName}`}
      >
        <UserIcon className="header__auth-icon" size={18} strokeWidth={1.8} />
        <span className="header__auth-text">{displayName}</span>
      </button>

      <button
        type="button"
        disabled={isLoggingOut}
        className="header__logout-btn"
        onClick={handleLogoutClick}
        aria-label="Выйти из аккаунта"
      >
        <LogoutIcon size={18} strokeWidth={1.8} />
      </button>
    </div>
  );
};
