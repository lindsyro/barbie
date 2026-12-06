import { MenuIcon } from "../../../icons";
import { HeaderAuth } from "./components/HeaderAuth";
import "./header.css";
import { HeaderWishlistButton } from "./components/HeaderWishlistButton";
import React from "react";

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
            <HeaderAuth
              onProfileClick={() => console.log("onProfileClick")}
            />

            <HeaderWishlistButton />
            {
              /* <button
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
            </button> */
              //       {/* Модальные окна авторизации */}
              // <LoginModal
              //   isOpen={authModal === "login"}
              //   onClose={closeAuthModal}
              //   onSwitchToRegister={() => openRegister()}
              //   onForgotPassword={() =>
              //     showNotification("Ссылка для сброса пароля отправлена на почту")
              //   }
              //   onLoginSuccess={handleLoginSuccessNav}
              // />
              // <RegisterModal
              //   isOpen={authModal === "register"}
              //   onClose={closeAuthModal}
              //   onSwitchToLogin={() => openLogin()}
              //   onRegisterSuccess={handleRegisterSuccessNav}
              // />
            }
          </div>
        </div>
      </div>
    </>
  );
}
