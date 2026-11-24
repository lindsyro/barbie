import React, { useState } from "react";
import "./footer.css";

export interface FooterProps {
  className?: string;
  onSubscribe?: (email: string) => void;
}

const CURRENT_YEAR = new Date().getFullYear();

const FOOTER_LINK_COLUMNS = [
  {
    title: "Выкройки кукол",
    links: [
      { href: "#girls-1-6", label: "Для девушек 1/6" },
      { href: "#girls-1-4", label: "Для девушек 1/4" },
      { href: "#guys", label: "Для парней" },
      { href: "#kids", label: "Для детей" },
      { href: "#all-patterns", label: "Все выкройки каталога" },
    ],
  },
  {
    title: "Покупателям",
    links: [
      { href: "#choose-doll", label: "Выбрать куклу" },
      { href: "#measurements", label: "Мерки кукол" },
      { href: "#account", label: "Личный кабинет" },
      { href: "#shopping-terms", label: "Условия покупки" },
      { href: "#reviews", label: "Отзывы мастериц" },
    ],
  },
] as const;

const FOOTER_SOCIAL_LINKS = [
  { href: "https://vk.com", label: "ВКонтакте" },
  { href: "https://ozon.ru", label: "Ozon" },
  { href: "https://rutube.ru", label: "Rutube" },
] as const;

const FOOTER_LEGAL_LINKS = [
  { href: "#privacy", label: "Политика конфиденциальности" },
  { href: "#terms", label: "Договор публичной оферты" },
  { href: "#cookies", label: "Cookies" },
] as const;

export const Footer: React.FC<FooterProps> = React.memo(
  ({ className = "", onSubscribe }) => {
    const [email, setEmail] = useState("");
    const [isSubscribed, setIsSubscribed] = useState(false);

    const handleSubscribeSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (email.trim()) {
        onSubscribe?.(email.trim());
        setIsSubscribed(true);
        setEmail("");
      }
    };

    return (
      <footer className={`footer ${className}`}>
        {/* Декоративная золотая разделительная линия */}
        <div className="footer__divider-accent" />

        {/* Блок подписки на новинки */}
        <div className="footer__newsletter">
          <div className="footer__container">
            <div className="footer__newsletter-content">
              <div className="footer__newsletter-info">
                <h3 className="footer__newsletter-title">
                  Узнавайте первыми о новых выкройках
                </h3>
                <p className="footer__newsletter-desc">
                  Подпишитесь на закрытые промокоды, бесплатные мастер-классы и
                  релизы новых коллекций для кукол.
                </p>
              </div>
              <div className="footer__newsletter-form-wrapper">
                {isSubscribed ? (
                  <div className="footer__newsletter-success">
                    ✓ Спасибо! Мы отправили вам промокод на скидку 10% на первый
                    заказ.
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubscribeSubmit}
                    className="footer__newsletter-form"
                  >
                    <input
                      type="email"
                      required
                      placeholder="Введите ваш e-mail"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="footer__newsletter-input"
                    />
                    <button type="submit" className="footer__newsletter-btn">
                      Подписаться
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Основная часть футера с колонками */}
        <div className="footer__main">
          <div className="footer__container footer__grid">
            {/* Колонка 1: Бренд и миссия */}
            <div className="footer__col footer__col--brand">
              <div className="footer__logo-group">
                <span className="footer__logo-title">GOOSE</span>
                <span className="footer__logo-sub">FASHION HOUSE</span>
              </div>
              <div className="footer__brand-text">
                <p>Искусство кукольной моды.</p>
                <p>
                  Создавайте стильную одежду для любимых кукол с нашими
                  PDF-выкройками и подробными видеоуроками.
                </p>
                <p>От первой строчки до маленького шедевра — вместе с GOOSE.</p>
              </div>
            </div>

            {/* Колонки 2 и 3: Каталог и Покупателям */}
            {FOOTER_LINK_COLUMNS.map((col) => (
              <div key={col.title} className="footer__col">
                <h4 className="footer__col-title">{col.title}</h4>
                <ul className="footer__list">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <a href={link.href} className="footer__link">
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            {/* Колонка 4: Контакты и сервис */}
            <div className="footer__col footer__col--contacts">
              <h4 className="footer__col-title">Контакты</h4>
              <div className="footer__contacts-wrap">
                {/* Смысловой блок 1: Соцсети и каналы */}
                <div className="footer__contact-block">
                  <span className="footer__contact-label">МЫ В СЕТИ</span>
                  <ul className="footer__contact-links">
                    {FOOTER_SOCIAL_LINKS.map((link) => (
                      <li key={link.href}>
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noreferrer"
                          className="footer__link"
                        >
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Смысловой блок 2: Поддержка и обратная связь */}
                <div className="footer__contact-block">
                  <span className="footer__contact-label">СЛУЖБА ЗАБОТЫ</span>
                  <a
                    href="mailto:support@goose-fashion.ru"
                    className="footer__contact-email"
                  >
                    support@goose-fashion.ru
                  </a>
                  <span className="footer__contact-hint">
                    Отвечаем ежедневно с 10:00 до 20:00
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Нижняя полоса с копирайтом */}
        <div className="footer__bottom">
          <div className="footer__container footer__bottom-inner">
            <p className="footer__copyright">
              © {CURRENT_YEAR} GOOSE Fashion House. Все права защищены.
            </p>
            <div className="footer__legal">
              {FOOTER_LEGAL_LINKS.map((link, idx) => (
                <React.Fragment key={link.href}>
                  {idx > 0 && <span className="footer__legal-sep">•</span>}
                  <a href={link.href} className="footer__legal-link">
                    {link.label}
                  </a>
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </footer>
    );
  },
);

Footer.displayName = "Footer";

export default Footer;
