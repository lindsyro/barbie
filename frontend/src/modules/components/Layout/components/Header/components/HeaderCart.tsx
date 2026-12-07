import React from "react";
import type { MouseEvent } from "react";
import { CartIcon } from "@/modules/components/icons";
import { useCartIds } from "@/api/patternLists";
import { useNavigate } from "react-router";

/** Кнопка корзины в шапке: сама знает количество выкроек в корзине */
export const HeaderCart: React.FC = () => {
  const navigate = useNavigate();
  const { data: ids = [] } = useCartIds();
  const cartCount = Array.isArray(ids) ? ids.length : 0;

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    navigate("/cart");
  };

  return (
    <button
      type="button"
      className="header__icon-btn header__icon-btn--cart"
      onClick={handleClick}
      aria-label="Корзина покупок"
    >
      <CartIcon size={22} strokeWidth={1.7} />
      {cartCount > 0 && (
        <span
          className="header__badge"
          aria-label={`Товаров в корзине: ${cartCount}`}
        >
          {cartCount}
        </span>
      )}
    </button>
  );
};
