import type { MouseEvent } from "react";
import { HeartIcon } from "@/modules/components/icons";
import { useIsInWishlist, useToggleWishlist } from "@/api/patternLists";

interface WishlistButtonProps {
  patternId: number;
  title: string;
}

/** Кнопка-сердечко: сама знает, в избранном ли выкройка, и переключает это состояние */
export const WishlistButton = ({ patternId, title }: WishlistButtonProps) => {
  const isLiked = useIsInWishlist(patternId);
  const { mutate: toggleWishlist, isPending } = useToggleWishlist();

  const cleanTitle = title.trim() || "выкройку";

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (isPending) return;
    toggleWishlist(patternId);
  };

  return (
    <button
      type="button"
      disabled={isPending}
      className={[
        "catalog-card__wishlist-btn",
        isLiked ? "catalog-card__wishlist-btn--active" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      onClick={handleClick}
      aria-pressed={isLiked}
      aria-label={
        isLiked
          ? `Удалить «${cleanTitle}» из избранного`
          : `Добавить «${cleanTitle}» в избранное`
      }
    >
      <HeartIcon size={18} filled={isLiked} />
    </button>
  );
};