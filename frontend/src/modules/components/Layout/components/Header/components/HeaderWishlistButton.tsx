import type { MouseEvent } from "react";
import React from "react";
import { HeartIcon } from "@/modules/components/icons";
import { useWishlistIds } from "@/api/patternLists";
import { useNavigate } from "react-router";

/** Кнопка избранного в шапке: сама знает количество сохранённых выкроек */
export const HeaderWishlistButton: React.FC = () => {
  const navigate = useNavigate();
  const { data: ids = [] } = useWishlistIds();
  const wishlistCount = Array.isArray(ids) ? ids.length : 0;

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    navigate("/wishlist"); // хардкорд
  };

  return (
    <button
      type="button"
      className="header__icon-btn"
      onClick={handleClick}
      aria-label="Избранные выкройки"
    >
      <HeartIcon size={21} strokeWidth={1.7} />
      {wishlistCount > 0 && (
        <span
          className="header__badge"
          aria-label={`Избранных выкроек: ${wishlistCount}`}
        >
          {wishlistCount}
        </span>
      )}
    </button>
  );
};
