import React from "react";
import { CheckIcon, LockIcon } from "@/modules/components/icons";
import type { CartPromo as CartPromoState } from "../hooks/useCartPromo";
import { formatPrice } from "../utils/formatPrice";
import { CartPromo } from "./CartPromo";

interface CartSummaryProps {
  itemsCount: number;
  promo: CartPromoState;
  onCheckout: () => void;
  isCreatingOrder?: boolean;
}

/** Правая колонка: промокод, суммы, кнопка оформления и гарантии */
export const CartSummary: React.FC<CartSummaryProps> = ({
  itemsCount,
  promo,
  onCheckout,
  isCreatingOrder = false,
}) => {
  const { totals } = promo;

  return (
    <aside className="cart-summary">
      <h2 className="cart-summary__title">Сводка заказа</h2>

      <CartPromo
        appliedPromo={promo.appliedPromo}
        promoError={promo.promoError}
        applyPromo={promo.applyPromo}
        removePromo={promo.removePromo}
        clearPromoError={promo.clearPromoError}
        discountPercent={totals.discountPercent}
      />

      {/* Строки цен */}
      <div className="cart-summary__rows">
        <div className="cart-summary__row">
          <span>Выкройки ({itemsCount} шт.):</span>
          <span>{formatPrice(totals.subtotal)}</span>
        </div>

        {totals.discount > 0 && (
          <div className="cart-summary__row cart-summary__row--discount">
            <span>Скидка по промокоду ({totals.discountPercent}%):</span>
            <span>-{formatPrice(totals.discount)}</span>
          </div>
        )}

        <div className="cart-summary__row">
          <span>Доставка:</span>
          <span className="cart-summary__free">Бесплатно (электронная)</span>
        </div>

        <div className="cart-summary__divider" />

        <div className="cart-summary__total-row">
          <span className="cart-summary__total-label">Итого:</span>
          <span className="cart-summary__total-value">
            {formatPrice(totals.total)}
          </span>
        </div>
      </div>

      {/* Кнопка оформления заказа */}
      <button
        type="button"
        className="cart-checkout-btn"
        onClick={onCheckout}
        disabled={isCreatingOrder}
      >
        <LockIcon size={18} strokeWidth={2} />
        <span>{isCreatingOrder ? "Оформляем заказ..." : "Оформить заказ"}</span>
      </button>

      {/* Блок преимуществ и безопасности */}
      <div className="cart-guarantees">
        <div className="cart-guarantee-item">
          <CheckIcon size={16} strokeWidth={2} />
          <span>Ссылки на PDF-файлы придут на email сразу после оплаты</span>
        </div>
        <div className="cart-guarantee-item">
          <CheckIcon size={16} strokeWidth={2} />
          <span>Бессрочный доступ к купленным выкройкам в личном кабинете</span>
        </div>
      </div>
    </aside>
  );
};
