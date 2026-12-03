import type { MouseEvent } from "react";
import { HeartIcon } from "@/modules/components/icons/index.ts";
import { useIsInWishlist, useToggleWishlist } from "@/api/patternLists.ts";

interface WishlistButtonProps {
  patternId: number;
  title: string;
}

/** Кнопка-сердечко: сама знает, в избранном ли выкройка, и переключает это состояние */
export const WishlistButton = ({ patternId, title }: WishlistButtonProps) => {
  const isLiked = useIsInWishlist(patternId);
  const toggleWishlist = useToggleWishlist();

  const handleClick = (e: MouseEvent) => {
    // Кнопка лежит внутри блока изображения, по клику на который открывается окно
    e.stopPropagation();
    toggleWishlist(patternId);
  };

  return (
    <button
      type="button"
      className={`catalog-card__wishlist-btn ${isLiked ? "catalog-card__wishlist-btn--active" : ""}`}
      onClick={handleClick}
      aria-label={
        isLiked
          ? `Удалить ${title} из избранного`
          : `Добавить ${title} в избранное`
      }
    >
      <HeartIcon size={18} filled={isLiked} />
    </button>
  );
};
