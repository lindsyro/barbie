import React from "react";
import { TrashIcon } from "@/modules/components/icons";
import type { PatternItem } from "@shared/types/patterns";
import { CartItemRow } from "./CartItemRow";

interface CartItemsCardProps {
  items: PatternItem[];
  onRemove: (patternId: number) => void;
  onClear: () => void;
  isClearing?: boolean;
}

/** Левая колонка: заголовок со счётчиком, кнопка очистки и список позиций */
export const CartItemsCard: React.FC<CartItemsCardProps> = ({
  items,
  onRemove,
  onClear,
  isClearing = false,
}) => (
  <div className="cart-card">
    <div className="cart-card__header">
      <h2 className="cart-card__title">
        Выкройки в заказе
        <span className="cart-card__count">({items.length})</span>
      </h2>
      <button
        type="button"
        onClick={onClear}
        disabled={isClearing}
        className="cart-card__clear-btn"
        aria-label="Очистить всю корзину"
      >
        <TrashIcon size={15} strokeWidth={1.8} />
        <span>Очистить корзину</span>
      </button>
    </div>

    <div className="cart-items-list">
      {items.map((pattern) => (
        <CartItemRow key={pattern.id} pattern={pattern} onRemove={onRemove} />
      ))}
    </div>
  </div>
);
