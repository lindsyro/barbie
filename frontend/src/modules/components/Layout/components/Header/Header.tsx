import React, { useState } from "react";
import { useNavigate } from "react-router";

import { HeaderAuth } from "./components/HeaderAuth";
import { HeaderWishlist } from "./components/HeaderWishlist";
import { HeaderCart } from "./components/HeaderCart";
import { MenuIcon } from "@/modules/components/icons";
import { Menu } from "./components/Menu/Menu.tsx";

import "./header.css";

const BASE = import.meta.env.BASE_URL;

export const Header: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  return (
    <>
      <div className="header__logo-block">
        <div className="header__container header__logo-block-inner">
          {/* Кнопка бургер-меню для мобильных */}
          <button
            type="button"
            className="header__burger-btn"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Открыть главное меню"
            aria-expanded={isMobileMenuOpen}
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
            <HeaderAuth onProfileClick={() => navigate("/account")} />
            <HeaderWishlist />
            <HeaderCart />
          </div>
        </div>
        {/* 3. Меню навигации под блоком логотипа */}
        <div className="header__nav-row">
          <div className="header__container header__nav-row-inner">
            <Menu />
          </div>
        </div>

        {/* Мобильное выпадающее меню (Drawer) */}
        <Menu
          variant="drawer"
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
        />
      </div>
    </>
  );
};
