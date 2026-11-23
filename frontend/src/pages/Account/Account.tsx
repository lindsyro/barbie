import React, { useState, useMemo, useCallback } from "react";
import {
  Breadcrumbs,
  PageHeader,
  PagePlaceholder,
  SearchInput,
  PatternModal,
  UserIcon,
  CheckIcon,
  DownloadIcon,
  ExclamationIcon,
} from "@/components/index.ts";
import type { CatalogPatternItem } from "@/api/patterns.ts";
import { useAsyncData } from "@/hooks/index.ts";
import {
  fetchPurchasedPatterns,
  type PurchasedPattern,
} from "@/api/orders.ts";
import "./account.css";
import "../pages.css";

export interface AccountProps {
  onBackToMain?: () => void;
  user?: { email: string; name?: string } | null;
  onLogout?: () => void;
  onOpenLogin?: () => void;
  onNavigateToCatalog?: () => void;
}

function formatDate(dateString?: string): string {
  if (!dateString) return "Недавно";
  try {
    return new Date(dateString).toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return dateString;
  }
}

export const Account: React.FC<AccountProps> = React.memo(({
  onBackToMain,
  user,
  onOpenLogin,
  onNavigateToCatalog,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPattern, setSelectedPattern] =
    useState<CatalogPatternItem | null>(null);

  const { data: purchasedData, isLoading } = useAsyncData(
    fetchPurchasedPatterns,
    {
      deps: [user],
      enabled: Boolean(user),
    },
  );
  const purchased = useMemo(
    () => purchasedData?.items || [],
    [purchasedData?.items],
  );

  const handleDownload = useCallback((item: PurchasedPattern) => {
    const link = document.createElement("a");
    link.href = item.downloadUrl || item.pattern.image;
    link.download = `${item.pattern.title}.pdf`;
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, []);

  const handleResetSearch = useCallback((e?: React.MouseEvent) => {
    e?.preventDefault();
    setSearchQuery("");
  }, []);

  const handleNavigateToCatalog = useCallback(
    (e?: React.MouseEvent) => {
      e?.preventDefault();
      if (onNavigateToCatalog) onNavigateToCatalog();
      else if (onBackToMain) onBackToMain();
    },
    [onNavigateToCatalog, onBackToMain],
  );

  const filteredPurchased = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return purchased;
    return purchased.filter((item) => {
      const titleMatch = item.pattern.title.toLowerCase().includes(q);
      const dollMatch = item.pattern.doll.toLowerCase().includes(q);
      const orderMatch = item.orderId.toLowerCase().includes(q);
      return titleMatch || dollMatch || orderMatch;
    });
  }, [purchased, searchQuery]);

  return (
    <div className="page-container account-page">
      {/* Верхняя строка: хлебные крошки слева, компактный поиск справа */}
      <div className="page-top-bar">
        <Breadcrumbs current="Личный кабинет" onBackToMain={onBackToMain} />
        {user && purchased.length > 0 && (
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Поиск по выкройкам..."
          />
        )}
      </div>

      {/* Заголовок страницы */}
      <PageHeader title="Личный кабинет" />

      {/* Если пользователь не авторизован */}
      {!user ? (
        <PagePlaceholder
          icon={<UserIcon size={36} strokeWidth={1.8} />}
          title="Вход не выполнен"
          description="Войдите или зарегистрируйтесь, чтобы получить доступ к купленным выкройкам и персональной коллекции лекал."
          buttonText="Войти в аккаунт"
          onButtonClick={onOpenLogin}
        />
      ) : (
        <div className="account-layout">
          {/* Раздел: Купленные выкройки */}
          <section className="account-section" aria-label="Купленные выкройки">
            {isLoading ? (
              <PagePlaceholder
                title="Загрузка выкроек..."
                description="Загружаем ваши приобретённые лекала из базы данных"
                buttonText=""
              />
            ) : purchased.length === 0 ? (
              /* Мягкий баннер отсутствия купленных выкроек (как в вишлисте) */
              <div className="account-empty-banner">
                <div className="account-empty-banner__content">
                  <ExclamationIcon size={18} aria-hidden="true" />
                  <div className="account-empty-banner__text">
                    <strong>У вас пока нет купленных выкроек.</strong>
                    <span> Все приобретённые лекала сохраняются здесь бессрочно и доступны для скачивания в любое время.</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleNavigateToCatalog}
                  className="account-empty-banner__btn"
                >
                  Перейти в каталог
                </button>
              </div>
            ) : filteredPurchased.length === 0 ? (
              /* Ничего не найдено по поисковому запросу */
              <PagePlaceholder
                title="Ничего не найдено"
                description={`По запросу «${searchQuery}» ничего не найдено.`}
                buttonText="Сбросить поиск"
                buttonHref="#"
                onButtonClick={handleResetSearch}
              />
            ) : (
              /* Сетка купленных выкроек */
              <div className="purchased-grid">
                {filteredPurchased.map((item) => (
                  <article
                    key={item.id}
                    className="purchased-card"
                    onClick={() => setSelectedPattern(item.pattern)}
                    style={{ cursor: "pointer" }}
                  >
                    <div className="purchased-card__top">
                      <div className="purchased-card__img-box">
                        <img
                          src={item.pattern.image}
                          alt={item.pattern.title}
                          className="purchased-card__img"
                          loading="lazy"
                        />
                      </div>
                      <div className="purchased-card__meta">
                        <span className="purchased-card__doll">
                          {item.pattern.doll}
                        </span>
                        <h4 className="purchased-card__title">
                          {item.pattern.title}
                        </h4>
                        <span className="purchased-card__format-tag">
                          <CheckIcon size={14} strokeWidth={2} />
                          {item.format || "PDF на А4 • Проверено"}
                        </span>
                      </div>
                    </div>

                    <div className="purchased-card__footer">
                      <div className="purchased-card__order-info">
                        <span>
                          Заказ:{" "}
                          <strong className="purchased-card__order-id">
                            #{item.orderId}
                          </strong>
                        </span>
                        <span>{formatDate(item.purchasedAt)}</span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownload(item);
                        }}
                        className="purchased-card__download-btn"
                        aria-label={`Скачать выкройку «${item.pattern.title}»`}
                      >
                        <DownloadIcon size={16} strokeWidth={2} />
                        <span>Скачать PDF (выкройка)</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {selectedPattern && (
        <PatternModal
          pattern={selectedPattern}
          onClose={() => setSelectedPattern(null)}
        />
      )}
    </div>
  );
});

Account.displayName = "Account";

export default Account;
