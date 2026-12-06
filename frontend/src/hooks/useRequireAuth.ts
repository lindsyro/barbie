// src/hooks/useRequireAuth.ts
import { useCallback } from "react";
import { useCurrentUser } from "@/api/auth";
import { useAuthModalStore } from "@/store/authModalStore";

/**
 * Возвращает функцию-обёртку: если пользователь вошёл, действие выполняется сразу,
 * иначе открывается окно входа, а действие выполнится после успешной авторизации.
 */
export const useRequireAuth = () => {
  const { data: user } = useCurrentUser();
  const openLogin = useAuthModalStore((s) => s.openLogin);

  return useCallback(
    (action: () => void) => {
      if (user) action();
      else openLogin({ onSuccess: action });
    },
    [user, openLogin],
  );
};

//Он нужен для действий, где вход обязателен.
// страница корзины
// import { useRequireAuth } from "@/hooks/useRequireAuth";

// const requireAuth = useRequireAuth();

// const handleCheckout = () => {
//   requireAuth(() => navigate("/checkout"));
// };

// <button onClick={handleCheckout}>Оформить заказ</button>
// Если пользователь не вошёл, откроется модалка входа, а после успешного входа или регистрации выполнится navigate("/checkout"). Если вошёл, действие выполнится сразу.
