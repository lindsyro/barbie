import React from "react";
import type { PurchasedPatternItem } from "@/api/orders";
import "./purchasedCard.css";
import { getPatternImages } from "@/modules/components/PatternCard/utils/patternImages";

export interface PurchasedCardProps {
  item: PurchasedPatternItem;
  onDownload?: (item: PurchasedPatternItem) => void;
  onReview?: (item: PurchasedPatternItem) => void;
}

export const PurchasedCard: React.FC<PurchasedCardProps> = ({
  item,
  onDownload,
  onReview,
}) => {
  const image = getPatternImages(item.patternId);

  return (
    <article className="purchased-store-card">
      {image ? (
        <div className="purchased-card__img-box">
          <img
            src={image[0]}
            alt={item.title}
            className="purchased-card__img"
            loading="lazy"
          />
        </div>
      ) : null}

      {item.doll ? (
        <span className="purchased-store-card__doll">{item.doll}</span>
      ) : null}

      <h3 className="purchased-store-card__title">{item.title}</h3>
      <div className="purchased-store-card__actions">
        {onReview ? (
          <button
            type="button"
            className="purchased-store-card__review-link"
            onClick={() => onReview(item)}
          >
            {item.rating ? (
              <>
                <span className="purchased-store-card__rating">
                  ★ {item.rating}
                </span>
                <span>Ваш отзыв</span>
              </>
            ) : (
              <span className="purchased-store-card__review-hint">
                Оставить отзыв
              </span>
            )}
          </button>
        ) : null}

        {onDownload ? (
          <button
            type="button"
            className="purchased-store-card__download-btn"
            onClick={() => onDownload(item)}
          >
            Скачать выкройку
          </button>
        ) : null}
      </div>
    </article>
  );
};
