import React from "react";
import { CheckIcon, DownloadIcon } from "@/components/icons/index.ts";
import type { PurchasedPattern } from "@/api/orders.ts";
import type { CatalogPatternItem } from "@/api/patterns.ts";
import "./purchasedCard.css";

export interface PurchasedCardProps {
  item: PurchasedPattern;
  onOpenPattern?: (pattern: CatalogPatternItem) => void;
  onDownload?: (item: PurchasedPattern) => void;
  formatDate?: (dateString?: string) => string;
  className?: string;
}

function defaultFormatDate(dateString?: string): string {
  if (!dateString) return "Недавно";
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

export const PurchasedCard: React.FC<PurchasedCardProps> = React.memo(({
  item,
  onOpenPattern,
  onDownload,
  formatDate = defaultFormatDate,
  className = "",
}) => {
  const handleOpen = () => {
    onOpenPattern?.(item.pattern);
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDownload?.(item);
  };

  return (
    <article
      className={`purchased-card ${className}`.trim()}
      onClick={handleOpen}
      style={{ cursor: onOpenPattern ? "pointer" : "default" }}
    >
      <div className="purchased-card__top">
        <div className="purchased-card__img-box">
          <img
            src={item.pattern.image}
            alt={item.pattern.title}
            className="purchased-card__img"
            loading="lazy"
          />
        </div>
        <div className="purchased-card__meta">
          <span className="purchased-card__doll">
            {item.pattern.doll}
          </span>
          <h4 className="purchased-card__title">
            {item.pattern.title}
          </h4>
          <span className="purchased-card__format-tag">
            <CheckIcon size={14} strokeWidth={2} />
            {item.format || "PDF на А4 • Проверено"}
          </span>
        </div>
      </div>

      <div className="purchased-card__footer">
        <div className="purchased-card__order-info">
          <span>
            Заказ:{" "}
            <strong className="purchased-card__order-id">
              #{item.orderId}
            </strong>
          </span>
          <span>{formatDate(item.purchasedAt)}</span>
        </div>

        <button
          type="button"
          onClick={handleDownload}
          className="purchased-card__download-btn"
          aria-label={`Скачать выкройку «${item.pattern.title}»`}
        >
          <DownloadIcon size={16} strokeWidth={2} />
          <span>Скачать PDF (выкройка)</span>
        </button>
      </div>
    </article>
  );
});

PurchasedCard.displayName = "PurchasedCard";

export default PurchasedCard;
