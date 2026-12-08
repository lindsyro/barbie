import React from "react";
import { Link } from "react-router";
import { useFooter } from "./useFooter";
import type { FooterLinkData } from "./footerData";
import "./footer.css";

export interface FooterProps {
  className?: string;
}

const CURRENT_YEAR = new Date().getFullYear();

/** Пути сайта — через <Link> (без перезагрузки), всё остальное — обычная ссылка */
const FooterLink: React.FC<{ link: FooterLinkData; className: string }> = ({
  link,
  className,
}) => {
  if (link.url.startsWith("/")) {
    return (
      <Link to={link.url} className={className}>
        {link.label}
      </Link>
    );
  }

  const opensInNewTab = link.target === "_blank" || /^https?:/i.test(link.url);
  return (
    <a
      href={link.url}
      className={className}
      {...(opensInNewTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {link.label}
    </a>
  );
};

export const Footer: React.FC<FooterProps> = React.memo(({ className = "" }) => {
  const { brandText, linkColumns, social, support, legalLinks } = useFooter();

  return (
    <footer className={`footer ${className}`}>
      {/* Декоративная золотая разделительная линия */}
      <div className="footer__divider-accent" />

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
              {brandText.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>
          </div>

          {/* Колонки со ссылками: категории каталога и «Покупателям» */}
          {linkColumns.map((col) => (
            <div key={col.title} className="footer__col">
              <h4 className="footer__col-title">{col.title}</h4>
              <ul className="footer__list">
                {col.links.map((link) => (
                  <li key={link.url}>
                    <FooterLink link={link} className="footer__link" />
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Колонка: контакты и сервис */}
          <div className="footer__col footer__col--contacts">
            <h4 className="footer__col-title">Контакты</h4>
            <div className="footer__contacts-wrap">
              <div className="footer__contact-block">
                <span className="footer__contact-label">{social.title}</span>
                <ul className="footer__contact-links">
                  {social.links.map((link) => (
                    <li key={link.url}>
                      <FooterLink link={link} className="footer__link" />
                    </li>
                  ))}
                </ul>
              </div>

              <div className="footer__contact-block">
                <span className="footer__contact-label">СЛУЖБА ЗАБОТЫ</span>
                <a
                  href={`mailto:${support.email}`}
                  className="footer__contact-email"
                >
                  {support.email}
                </a>
                <span className="footer__contact-hint">{support.hint}</span>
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
            {legalLinks.map((link, idx) => (
              <React.Fragment key={link.url}>
                {idx > 0 && <span className="footer__legal-sep">•</span>}
                <FooterLink link={link} className="footer__legal-link" />
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
});

Footer.displayName = "Footer";
