import React, { useCallback, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useCreateOrder } from "@/api/orders";
import {
  useCartPatterns,
  useClearCart,
  useRemoveFromCart,
} from "@/api/patternLists";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { Notice, PageHeaderBar } from "@/modules/components/index.ts";
import { CartItemsCard } from "./components/CartItemsCard";
import { CartSkeleton } from "./components/CartSkeleton";
import { CartSummary } from "./components/CartSummary";
import { useCartPromo } from "./hooks/useCartPromo";

import "./cart.css";

export const Cart: React.FC = () => {
  const { items, isLoading, isError } = useCartPatterns();
  const { mutate: removeItem } = useRemoveFromCart();
  const { mutate: clearCart, isPending: isClearing } = useClearCart();
  const { mutateAsync: createOrder, isPending: isCreatingOrder } =
    useCreateOrder();
  const requireAuth = useRequireAuth();
  const navigate = useNavigate();

  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price, 0),
    [items],
  );
  const promo = useCartPromo(subtotal);

  const handleClear = useCallback(() => clearCart(), [clearCart]);

  // Оформление заказа доступно только вошедшим пользователям:
  // гостю откроется окно входа, а после успешного входа действие выполнится.
  const handleCheckout = useCallback(() => {
    setCheckoutError(null);

    requireAuth(async () => {
      try {
        const payloadItems = items.map((item) => ({
          patternId: item.id,
        }));

        await createOrder({
          items: payloadItems,
          paymentMethod: "card",
          promoCode: promo.appliedPromo,
        });

        // Переходим в личный кабинет, где заказ со статусом pending можно оплатить в тестовом режиме
        navigate("/account");
      } catch (err) {
        setCheckoutError(
          err instanceof Error
            ? err.message
            : "Не удалось оформить заказ. Попробуйте ещё раз.",
        );
      }
    });
  }, [requireAuth, items, promo.appliedPromo, createOrder, navigate]);

  return (
    <div className="cart-container">
      <PageHeaderBar title="Корзина покупок" />

      {checkoutError && <Notice variant="error" message={checkoutError} />}

      {isLoading ? (
        <CartSkeleton />
      ) : isError ? (
        <Notice
          variant="error"
          message="Не удалось загрузить корзину. Проверьте соединение."
        />
      ) : items.length === 0 ? (
        <Notice
          variant="info"
          message="Ваша корзина пуста"
          action={{
            label: "В каталог",
            onClick: () => navigate("/catalog"),
          }}
        />
      ) : (
        <div className="cart-layout">
          <div className="cart-main">
            <CartItemsCard
              items={items}
              onRemove={removeItem}
              onClear={handleClear}
              isClearing={isClearing}
            />

            <div className="cart-actions-row">
              <Link to="/catalog" className="cart-continue-link">
                ← Вернуться в каталог за другими выкройками
              </Link>
            </div>
          </div>

          <CartSummary
            itemsCount={items.length}
            promo={promo}
            onCheckout={handleCheckout}
            isCreatingOrder={isCreatingOrder}
          />
        </div>
      )}
    </div>
  );
};

Cart.displayName = "Cart";
