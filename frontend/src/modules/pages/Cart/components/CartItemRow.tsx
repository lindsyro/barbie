import React from "react";
import { CheckIcon, CloseIcon } from "@/modules/components/icons";
import type { PatternItem } from "@shared/types/patterns";
import { formatPrice } from "../utils/formatPrice";
import { getPatternImages } from "@/modules/components/PatternCard/utils/patternImages";

interface CartItemRowProps {
  pattern: PatternItem;
  onRemove: (patternId: number) => void;
}

/** Одна позиция корзины. memo: при удалении соседней позиции не перерисовывается */
export const CartItemRow: React.FC<CartItemRowProps> = React.memo(
  ({ pattern, onRemove }) => {
    const image = getPatternImages(pattern.id);
    const dollNames = pattern.dolls.map((d) => d.nameRu).join(" | ");
    return (
      <article className="cart-item">
        {/* Фото выкройки */}
        <div className="cart-item__img-box">
          <img
            src={image[0]}
            alt={pattern.title}
            className="cart-item__img"
            loading="lazy"
          />
        </div>

        {/* Информация */}
        <div className="cart-item__info">
          <h3 className="cart-item__title">{pattern.title}</h3>
          <p className="cart-item__doll">{dollNames}</p>
          <span className="cart-item__digital-badge">
            <CheckIcon size={14} strokeWidth={2} />
            PDF на А4 • Мгновенно на email
          </span>
        </div>

        {/* Цена */}
        <div className="cart-item__price-box">
          <span className="cart-item__price">{formatPrice(pattern.price)}</span>
          <span className="cart-item__price-note">1 файл выкройки</span>
        </div>

        {/* Кнопка удаления */}
        <button
          type="button"
          className="cart-item__remove-btn"
          onClick={() => onRemove(pattern.id)}
          aria-label={`Удалить ${pattern.title}`}
        >
          <CloseIcon size={18} strokeWidth={1.8} />
        </button>
      </article>
    );
  },
);

CartItemRow.displayName = "CartItemRow";
