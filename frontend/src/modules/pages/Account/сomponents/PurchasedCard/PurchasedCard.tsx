import React from "react";
import type { PurchasedPatternItem } from "@/api/orders";
import "./purchasedCard.css";
import { getPatternImages } from "@/modules/components/PatternCard/utils/patternImages";

export interface PurchasedCardProps {
  item: PurchasedPatternItem;
  onDownload?: (item: PurchasedPatternItem) => void;
}

function formatDate(dateString?: string): string {
  if (!dateString) return "";
  try {
    return new Date(dateString).toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return dateString;
  }
}

export const PurchasedCard: React.FC<PurchasedCardProps> = ({
  item,
  onDownload,
}) => {
  const dateText = formatDate(item.purchasedAt);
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

      <div className="purchased-store-card__meta">
        <span>{item.format}</span>
        <span>Заказ #{item.orderId}</span>
        {dateText ? <span>{dateText}</span> : null}
      </div>

      {onDownload ? (
        <button
          type="button"
          className="purchased-store-card__download-btn"
          onClick={() => onDownload(item)}
        >
          Скачать
        </button>
      ) : null}
    </article>
  );
};
