import React from "react";

import { HeaderAuth } from "./components/HeaderAuth";
import { HeaderWishlist } from "./components/HeaderWishlist";
import { HeaderCart } from "./components/HeaderCart";
import { MenuIcon } from "@/modules/components/icons";

import "./header.css";

const BASE = import.meta.env.BASE_URL;

export const Header: React.FC = () => {
  return (
    <>
      <div className="header__logo-block">
        <div className="header__container header__logo-block-inner">
          {/* Кнопка бургер-меню для мобильных */}
          <button
            type="button"
            className="header__burger-btn"
            onClick={() => console.log("handleOpenMobileMenu")}
            aria-label="Открыть главное меню"
          >
            <MenuIcon size={24} />
          </button>

          {/* Логотип */}
          <a
            href="#main"
            className="header__logo-link"
            aria-label="GOOSE Fashion House — Главная"
          >
            <img
              src={`${BASE}logo.png`}
              alt="GOOSE FASHION HOUSE"
              className="header__logo-img"
            />
          </a>

          {/* Правая панель: Вход/Регистрация, Избранное, Корзина */}
          <div className="header__actions">
            <HeaderAuth onProfileClick={() => console.log("onProfileClick")} />
            <HeaderWishlist />
            <HeaderCart />
          </div>
        </div>
      </div>
    </>
  );
};
