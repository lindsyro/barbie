import { CartIcon, CheckIcon, HeartIcon } from "@/modules/components/icons/index.ts";
import {
  useAddToCart,
  useIsInCart,
  useIsInWishlist,
  useRemoveFromCart,
  useToggleWishlist,
} from "@/api/patternLists.ts";
// import { useCartStore } from "@/store/index.ts";

interface PatternActionsProps {
  patternId: number;
  title: string;
}

export const PatternActions = ({ patternId, title }: PatternActionsProps) => {
  const isInCart = useIsInCart(patternId);
  const isLiked = useIsInWishlist(patternId);
  const addToCart = useAddToCart();
  const removeFromCart = useRemoveFromCart();
  const toggleWishlist = useToggleWishlist();

  // Пока покупки хранятся в локальном хранилище (позже можно перенести на сервер)
  // const isPurchased = useCartStore((s) => s.isPurchased(patternId));
  const isPurchased = false;

  return (
    <div className="pattern-actions">
      {isPurchased ? (
        <button
          type="button"
          className="pattern-actions__cart pattern-actions__cart--purchased"
          disabled
        >
          <CheckIcon size={18} strokeWidth={2.5} />
          <span>Куплено</span>
        </button>
      ) : (
        <button
          type="button"
          className={`pattern-actions__cart ${isInCart ? "pattern-actions__cart--added" : ""}`}
          onClick={() => (isInCart ? removeFromCart : addToCart).mutate(patternId)}
          aria-label={
            isInCart ? `Убрать из корзины: ${title}` : `Добавить в корзину: ${title}`
          }
        >
          {isInCart ? (
            <>
              <CheckIcon size={18} strokeWidth={2.5} />
              <span>В корзине</span>
            </>
          ) : (
            <>
              <CartIcon size={18} />
              <span>В корзину</span>
            </>
          )}
        </button>
      )}

      <button
        type="button"
        className={`pattern-actions__wishlist ${isLiked ? "pattern-actions__wishlist--active" : ""}`}
        onClick={() => toggleWishlist(patternId)}
        aria-pressed={isLiked}
        aria-label={
          isLiked
            ? `Удалить ${title} из избранного`
            : `Добавить ${title} в избранное`
        }
      >
        <HeartIcon size={20} filled={isLiked} />
      </button>
    </div>
  );
};
