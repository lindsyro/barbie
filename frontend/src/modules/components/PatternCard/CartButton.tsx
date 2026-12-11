import { CartIcon, CheckIcon } from "@/modules/components/icons/index.ts";
import {
  useAddToCart,
  useIsInCart,
  useRemoveFromCart,
} from "@/api/patternLists.ts";
import { usePurchasedPatternIds } from "./hooks/usePurchasedPatternIds";

interface CartButtonProps {
  patternId: number;
  title: string;
}

/** Кнопка корзины с тремя состояниями: куплено / в корзине / можно добавить */
export const CartButton = ({ patternId, title }: CartButtonProps) => {
  const isInCart = useIsInCart(patternId);
  const addToCart = useAddToCart();
  const removeFromCart = useRemoveFromCart();
  const { isPurchased: checkIsPurchased } = usePurchasedPatternIds();

  const isPurchased = checkIsPurchased(patternId);

  if (isPurchased) {
    return (
      <button
        type="button"
        className="catalog-card__btn-cart catalog-card__btn-cart--purchased"
        disabled
        aria-label={`Выкройка «${title}» уже куплена`}
      >
        <CheckIcon size={14} strokeWidth={2.5} />
        <span>Куплено</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      className={`catalog-card__btn-cart ${isInCart ? "catalog-card__btn-cart--added" : ""}`}
      disabled={addToCart.isPending || removeFromCart.isPending}
      onClick={() => (isInCart ? removeFromCart : addToCart).mutate(patternId)}
      aria-label={
        isInCart
          ? `Убрать из корзины: ${title}`
          : `Добавить в корзину: ${title}`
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
  );
};
