import React from "react";

/** Заглушка на время загрузки корзины (при желании замените на полноценный скелетон) */
export const CartSkeleton: React.FC = () => (
  <div className="cart-card" aria-busy="true" aria-label="Загрузка корзины">
    <p className="cart-card__title">Загружаем корзину…</p>
  </div>
);
