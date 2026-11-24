import React, { useState, useEffect, useMemo } from "react";
import Menu from "../Menu/Menu.tsx";
import { buildMenuItems } from "../Menu/menuData.ts";
import type { MenuItem } from "../Menu/types.ts";
import {
  UserIcon,
  HeartIcon,
  CartIcon,
  MenuIcon,
  LogoutIcon,
  VkIcon,
  CommunityIcon,
  WhatsAppIcon,
  YoutubeIcon,
} from "../icons/index.ts";
import { useAsyncData } from "../../hooks/index.ts";
import { fetchDollCategories } from "../../api/dolls.ts";
import { fetchMenuItems } from "../../api/menu.ts";
import "./header.css";

export interface HeaderProps {
  cartCount?: number;
  wishlistCount?: number;
  onCartClick?: () => void;
  onWishlistClick?: () => void;
  onAuthClick?: () => void;
  onLogout?: () => void;
  menuItems?: MenuItem[];
  activeHref?: string;
  className?: string;
  isLoggedIn?: boolean;
  userName?: string;
}

const BASE = import.meta.env.BASE_URL;

const SOCIAL_LINKS = [
  { href: "#", label: "ВКонтакте", external: true, Icon: VkIcon },
  { href: "#social", label: "Сообщество", external: false, Icon: CommunityIcon },
  { href: "#", label: "WhatsApp", external: true, Icon: WhatsAppIcon },
  { href: "#", label: "YouTube", external: true, Icon: YoutubeIcon },
] as const;

export const Header: React.FC<HeaderProps> = React.memo(
  ({
    cartCount = 1,
    wishlistCount = 0,
    onCartClick,
    onWishlistClick,
    onAuthClick,
    onLogout,
    menuItems: customMenuItems,
    activeHref,
    className = "",
    isLoggedIn = false,
    userName = "",
  }) => {
    // Динамическая загрузка категорий кукол со связанными куклами из базы данных
    const { data: categories = [] } = useAsyncData(fetchDollCategories, {
      initialData: [],
    });

    // Динамическая загрузка структуры пунктов меню из базы данных
    const { data: dbMenuItems = [] } = useAsyncData(fetchMenuItems, {
      initialData: [],
    });

    const menuItems = useMemo(() => {
      if (customMenuItems) return customMenuItems;
      const baseItems = dbMenuItems.length > 0 ? dbMenuItems : undefined;
      return buildMenuItems(categories, baseItems);
    }, [customMenuItems, categories, dbMenuItems]);

    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
      const handleScroll = () => {
        setIsScrolled(window.scrollY > 20);
      };
      window.addEventListener("scroll", handleScroll);
      return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const handleOpenMobileMenu = () => setIsMobileMenuOpen(true);
    const handleCloseMobileMenu = () => setIsMobileMenuOpen(false);

    const handleLogoutClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      onLogout?.();
    };

    return (
      <>
        <header
          className={`header ${isScrolled ? "header--scrolled" : ""} ${className}`}
        >
          {/* 1. Верхняя полоса с соцсетями (золотые иконки справа) */}
          <div className="header__top-bar">
            <div className="header__container header__top-bar-inner">
              <div className="header__socials">
                {SOCIAL_LINKS.map(({ href, label, external, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noreferrer" : undefined}
                    className="header__social-link"
                    aria-label={label}
                  >
                    <Icon size={18} />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* 2. Блок с логотипом над меню (логотип слева, действия справа) */}
          <div className="header__logo-block">
            <div className="header__container header__logo-block-inner">
              {/* Кнопка бургер-меню для мобильных */}
              <button
                type="button"
                className="header__burger-btn"
                onClick={handleOpenMobileMenu}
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
                {/* Вход / Регистрация или Профиль с кнопкой выхода */}
                {isLoggedIn ? (
                  <div className="header__user-wrapper">
                    <button
                      type="button"
                      className="header__auth-btn"
                      onClick={onAuthClick}
                      aria-label={`Личный кабинет: ${userName || "Профиль"}`}
                    >
                      <UserIcon
                        className="header__auth-icon"
                        size={18}
                        strokeWidth={1.8}
                      />
                      <span className="header__auth-text">
                        {userName || "Кабинет"}
                      </span>
                    </button>

                    <button
                      type="button"
                      className="header__logout-btn"
                      onClick={handleLogoutClick}
                      aria-label="Выйти из аккаунта"
                    >
                      <LogoutIcon size={18} strokeWidth={1.8} />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="header__auth-btn"
                    onClick={onAuthClick}
                    aria-label="Вход или регистрация"
                  >
                    <UserIcon
                      className="header__auth-icon"
                      size={18}
                      strokeWidth={1.8}
                    />
                    <span className="header__auth-text">Вход/Регистрация</span>
                  </button>
                )}

                {/* Избранное (сердечко) */}
                <button
                  type="button"
                  className="header__icon-btn"
                  onClick={onWishlistClick}
                  aria-label="Избранные выкройки"
                >
                  <HeartIcon size={21} strokeWidth={1.7} />
                  {wishlistCount > 0 && (
                    <span
                      className="header__badge"
                      aria-label={`Избранных товаров: ${wishlistCount}`}
                    >
                      {wishlistCount}
                    </span>
                  )}
                </button>

                {/* Корзина (с тёмным круглым бейджем) */}
                <button
                  type="button"
                  className="header__icon-btn header__icon-btn--cart"
                  onClick={onCartClick}
                  aria-label="Корзина покупок"
                >
                  <CartIcon size={22} strokeWidth={1.7} />
                  {cartCount > 0 && (
                    <span
                      className="header__cart-badge"
                      aria-label={`Товаров в корзине: ${cartCount}`}
                    >
                      {cartCount}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* 3. Меню навигации под блоком логотипа */}
          <div className="header__nav-row">
            <div className="header__container header__nav-row-inner">
              <Menu variant="horizontal" items={menuItems} activeHref={activeHref} />
            </div>
          </div>
        </header>

        {/* Мобильное выпадающее меню (Drawer) */}
        <Menu
          variant="drawer"
          isOpen={isMobileMenuOpen}
          onClose={handleCloseMobileMenu}
          items={menuItems}
          activeHref={activeHref}
        />
      </>
    );
  },
);

Header.displayName = "Header";

export default Header;
