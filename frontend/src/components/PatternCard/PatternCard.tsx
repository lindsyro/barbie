import React from "react";
import {
  HeartIcon,
  CartIcon,
  CheckIcon,
  ImageIcon,
} from "@/components/icons/index.ts";
import type { CatalogPatternItem } from "@/api/patterns.ts";
import { getPatternImages } from "@/utils/patternImages.ts";
import "./patternCard.css";

export interface PatternCardProps {
  pattern: CatalogPatternItem;
  isLiked?: boolean;
  isInCart?: boolean;
  isPurchased?: boolean;
  onToggleWishlist?: (patternId: number) => void;
  onAddToCart?: (pattern: CatalogPatternItem) => void;
  onOpenPattern?: (pattern: CatalogPatternItem) => void;
}

export const PatternCard: React.FC<PatternCardProps> = React.memo(
  ({
    pattern,
    isLiked = false,
    isInCart = false,
    isPurchased = false,
    onToggleWishlist,
    onAddToCart,
    onOpenPattern,
  }) => {
    const handleOpen = () => {
      onOpenPattern?.(pattern);
    };

    const handleToggleWishlist = (e: React.MouseEvent) => {
      e.stopPropagation();
      onToggleWishlist?.(pattern.id);
    };

    const handleAddToCart = (e: React.MouseEvent) => {
      e.stopPropagation();
      onAddToCart?.(pattern);
    };

    const autoImages = getPatternImages(pattern.id);
    const photosCount =
      pattern.images?.length || (autoImages.length > 0 ? autoImages.length : 1);

    const rawImg = pattern.image || "";
    const cleanImg = rawImg.includes("/barbie/barbie/")
      ? rawImg.replace(/^(\/?barbie\/)+/i, "/barbie/")
      : rawImg;
    const imageSrc = cleanImg || autoImages[0] || "";

    return (
      <article className="catalog-card">
        {/* Блок изображения выкройки */}
        <div
          className="catalog-card__img-box"
          onClick={handleOpen}
        >
          <img
            src={imageSrc}
            alt={pattern.title}
            className="catalog-card__img"
            loading="lazy"
            onError={(e) => {
              if (autoImages[0] && e.currentTarget.src !== autoImages[0]) {
                e.currentTarget.src = autoImages[0];
              }
            }}
          />

          {/* Счетчик дополнительных фото */}
          {photosCount > 1 && (
            <span className="catalog-card__photos-count">
              <ImageIcon size={12} />
              <span>{photosCount}</span>
            </span>
          )}

          {/* Кнопка "В избранное" (лайк) */}
          <button
            type="button"
            className={`catalog-card__wishlist-btn ${isLiked ? "catalog-card__wishlist-btn--active" : ""}`}
            onClick={handleToggleWishlist}
            aria-label={
              isLiked
                ? `Удалить ${pattern.title} из избранного`
                : `Добавить ${pattern.title} в избранное`
            }
          >
            <HeartIcon size={18} filled={isLiked} />
          </button>
        </div>

        {/* Информация о товаре */}
        <div className="catalog-card__body">
          <span className="catalog-card__doll-fit">{pattern.doll}</span>
          <h3
            className="catalog-card__title"
            onClick={handleOpen}
          >
            {pattern.title}
          </h3>

          {/* Нижняя плашка: цена и корзина */}
          <div className="catalog-card__footer">
            <span className="catalog-card__price">{pattern.price} ₽</span>

            {isPurchased ? (
              <button
                type="button"
                className="catalog-card__btn-cart catalog-card__btn-cart--purchased"
                disabled
                aria-label={`Выкройка «${pattern.title}» уже куплена`}
              >
                <CheckIcon size={14} strokeWidth={2.5} />
                <span>Куплено</span>
              </button>
            ) : (
              <button
                type="button"
                className={`catalog-card__btn-cart ${isInCart ? "catalog-card__btn-cart--added" : ""}`}
                onClick={handleAddToCart}
                aria-label={
                  isInCart
                    ? `Убрать из корзины: ${pattern.title}`
                    : `Добавить в корзину: ${pattern.title}`
                }
              >
                {isInCart ? (
                  <>
                    <CheckIcon size={14} strokeWidth={2.5} />
                    <span>В корзине</span>
                  </>
                ) : (
                  <>
                    <CartIcon size={14} />
                    <span>В корзину</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </article>
    );
  },
);

PatternCard.displayName = "PatternCard";

export default PatternCard;
