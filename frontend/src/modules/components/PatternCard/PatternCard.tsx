import { ImageIcon } from "@/modules/components/icons/index.ts";
import type { PatternItem } from "@shared/types/patterns";
import { getPatternImages } from "./utils/patternImages.ts";
import { WishlistButton } from "./WishlistButton.tsx";
import { CartButton } from "./CartButton.tsx";
import { useNavigate } from "react-router";
import "./patternCard.css";

export interface PatternCardProps {
  pattern: PatternItem;
}

export const PatternCard = ({ pattern }: PatternCardProps) => {
  const images = getPatternImages(pattern.id);
  const cover = images[0];
  const photosCount = Math.max(images.length, 1);
  const dollNames = pattern.dolls.map((d) => d.nameRu).join(" | ");
  const navigate = useNavigate();

  return (
    <article className="catalog-card">
      {/* Блок изображения выкройки */}
      <div
        className="catalog-card__img-box"
        onClick={() => {
          console.log("click on pattern img");
        }}
      >
        {cover && (
          <img
            src={cover}
            alt={pattern.title}
            className="catalog-card__img"
            loading="lazy"
          />
        )}

        {/* Счетчик дополнительных фото */}
        {photosCount > 1 && (
          <span className="catalog-card__photos-count">
            <ImageIcon size={12} />
            <span>{photosCount}</span>
          </span>
        )}

        <WishlistButton patternId={pattern.id} title={pattern.title} />
      </div>

      {/* Информация о товаре */}
      <div className="catalog-card__body">
        <span className="catalog-card__doll-fit">{dollNames}</span>
        <h3
          className="catalog-card__title"
          onClick={() => navigate(`/patterns/${pattern.id}`)}
        >
          {pattern.title}
        </h3>

        {/* Нижняя плашка: цена и корзина */}
        <div className="catalog-card__footer">
          <span className="catalog-card__price">{pattern.price} ₽</span>
          <CartButton patternId={pattern.id} title={pattern.title} />
        </div>
      </div>
    </article>
  );
};
