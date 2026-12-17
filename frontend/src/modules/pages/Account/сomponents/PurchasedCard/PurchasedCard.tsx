import React from "react";
import type { PurchasedPatternItem } from "@/api/orders";
import type { PatternReview } from "@/api/reveiws";
import "./purchasedCard.css";
import { getPatternImages } from "@/modules/components/PatternCard/utils/patternImages";

export interface PurchasedCardProps {
  item: PurchasedPatternItem;
  review?: PatternReview;
  onDownload?: (item: PurchasedPatternItem) => void;
  onReview?: (item: PurchasedPatternItem) => void;
}

export const PurchasedCard: React.FC<PurchasedCardProps> = ({
  item,
  review,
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
        {!review && onReview ? (
          <button
            type="button"
            className="purchased-store-card__review-link"
            onClick={() => onReview(item)}
          >
            <span className="purchased-store-card__review-hint">
              Оставить отзыв
            </span>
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

      {review ? (
        <div className="purchased-store-card__review">
          <div className="purchased-store-card__review-top">
            <span className="purchased-store-card__rating">
              ★ {review.rating}
            </span>
            <span className="purchased-store-card__review-status">
              {review.isPublished ? "Опубликован" : "На модерации"}
            </span>
          </div>
          <p className="purchased-store-card__review-text">{review.text}</p>
        </div>
      ) : null}
    </article>
  );
};
