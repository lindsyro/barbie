import { useCallback, useMemo, useState } from "react";

/**
 * Доступные промокоды: код -> доля скидки.
 * TODO: когда на бэкенде появится проверка промокодов, заменить на запрос.
 * Итоговую сумму заказа в любом случае должен считать сервер.
 */
const PROMO_CODES: Record<string, number> = {
  BARBIE10: 0.1,
  SEW15: 0.15,
  VIP20: 0.2,
};

/** Промокод и итоговые суммы корзины */
export function useCartPromo(subtotal: number) {
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);

  /** Возвращает true, если промокод принят */
  const applyPromo = useCallback((raw: string): boolean => {
    const code = raw.trim().toUpperCase();

    if (!code) {
      setPromoError("Введите промокод");
      return false;
    }
    if (PROMO_CODES[code] === undefined) {
      setPromoError("Промокод не найден или срок действия истек");
      return false;
    }

    setAppliedPromo(code);
    setPromoError(null);
    return true;
  }, []);

  const removePromo = useCallback(() => {
    setAppliedPromo(null);
    setPromoError(null);
  }, []);

  const clearPromoError = useCallback(() => setPromoError(null), []);

  const discountRate = appliedPromo ? PROMO_CODES[appliedPromo] : 0;

  const totals = useMemo(() => {
    const discount = Math.round(subtotal * discountRate);
    return {
      subtotal,
      discount,
      discountPercent: Math.round(discountRate * 100),
      total: subtotal - discount,
    };
  }, [subtotal, discountRate]);

  return {
    appliedPromo,
    promoError,
    applyPromo,
    removePromo,
    clearPromoError,
    totals,
  };
}

export type CartPromo = ReturnType<typeof useCartPromo>;
