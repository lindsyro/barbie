import React, { useState } from "react";
import type { CartPromo as CartPromoState } from "../hooks/useCartPromo";

type CartPromoProps = Pick<
  CartPromoState,
  "appliedPromo" | "promoError" | "applyPromo" | "removePromo" | "clearPromoError"
> & { discountPercent: number };

/** Поле ввода промокода или плашка применённого промокода */
export const CartPromo: React.FC<CartPromoProps> = ({
  appliedPromo,
  promoError,
  applyPromo,
  removePromo,
  clearPromoError,
  discountPercent,
}) => {
  const [input, setInput] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (applyPromo(input)) setInput("");
  };

  return (
    <div className="cart-promo">
      {appliedPromo ? (
        <div className="cart-promo__applied">
          <span>
            Промокод {appliedPromo} (-{discountPercent}%) применен
          </span>
          <button
            type="button"
            onClick={removePromo}
            className="cart-promo__remove-btn"
            aria-label="Удалить промокод"
          >
            ×
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="cart-promo__form">
          <input
            type="text"
            placeholder="Промокод (GOOSE10)"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              if (promoError) clearPromoError();
            }}
            className="cart-promo__input"
          />
          <button type="submit" className="cart-promo__btn">
            Применить
          </button>
        </form>
      )}
      {promoError && <span className="cart-promo__error">{promoError}</span>}
    </div>
  );
};
