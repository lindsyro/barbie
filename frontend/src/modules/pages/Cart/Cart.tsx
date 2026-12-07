import React, { useCallback, useMemo } from "react";
import { Link } from "react-router";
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
import { useNavigate } from "react-router";

import "./cart.css";

export const Cart: React.FC = () => {
  const { items, isLoading, isError } = useCartPatterns();
  const { mutate: removeItem } = useRemoveFromCart();
  const { mutate: clearCart, isPending: isClearing } = useClearCart();
  const requireAuth = useRequireAuth();
  const navigate = useNavigate();

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price, 0),
    [items],
  );
  const promo = useCartPromo(subtotal);

  const handleClear = useCallback(() => clearCart(), [clearCart]);

  // Оформление заказа доступно только вошедшим пользователям:
  // гостю откроется окно входа, а после успешного входа действие выполнится.
  const handleCheckout = useCallback(() => {
    requireAuth(() => {
      // TODO: создание заказа (на бэкенде пока нет роута /api/orders)
      console.log("checkout", { patternIds: items.map((i) => i.id) });
    });
  }, [requireAuth, items]);

  return (
    <div className="cart-container">
      <PageHeaderBar title="Корзина покупок" />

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
          />
        </div>
      )}
    </div>
  );
};

Cart.displayName = "Cart";
