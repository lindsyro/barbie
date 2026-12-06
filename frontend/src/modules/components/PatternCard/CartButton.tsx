import { CartIcon, CheckIcon } from "@/modules/components/icons/index.ts";
import {
  useAddToCart,
  useIsInCart,
  useRemoveFromCart,
} from "@/api/patternLists.ts";
// import { useCartStore } from "@/store/index.ts";

interface CartButtonProps {
  patternId: number;
  title: string;
}

/** Кнопка корзины с тремя состояниями: куплено / в корзине / можно добавить */
export const CartButton = ({ patternId, title }: CartButtonProps) => {
  const isInCart = useIsInCart(patternId);
  const addToCart = useAddToCart();
  const removeFromCart = useRemoveFromCart();

  // Пока покупки хранятся в локальном хранилище (позже можно перенести на сервер)
  // const isPurchased = useCartStore((s) => s.isPurchased(patternId));
  const isPurchased = false;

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
