import React, { useMemo, useState } from "react";
import { useWishlistPatterns } from "@/api/patternLists";

import "./wishlist.css";
import { Notice, PageHeaderBar } from "@/modules/components/index.ts";
import { PatternCardSkeleton } from "../Catalog/components/PatternCardSkeleton/PatternCardSkeleton";
import { PatternCard } from "../Catalog/components/PatternCard/PatternCard";
import type { PatternItem } from "@shared/types/patterns";
import { WishlistGuestBanner } from "./components/WishlistGuestBanner";
import { useNavigate } from "react-router";
import { filterPatterns } from "../Catalog/utils/filterPatterns";

export const Wishlist: React.FC = React.memo(() => {
  const { items, isLoading, isError } = useWishlistPatterns();
  const [searchQuery, setSearchQuery] = useState("");
  function handleOpenPattern(): void {
    console.log("open pattern");
  }
  const isLoggedIn = false;
  const navigate = useNavigate();

  const filteredItems = useMemo(
    () =>
      filterPatterns(items, {
        searchQuery,
      }),
    [items, searchQuery],
  );

  return (
    <div className="page-container wishlist-page">
      {/* Верхняя строка: хлебные крошки слева, компактный поиск справа */}
      <PageHeaderBar
        title="Избранное"
        search={{
          value: searchQuery,
          onChange: setSearchQuery,
          placeholder: "Поиск выкройки...",
        }}
      />

      {!isLoggedIn ? (
        <WishlistGuestBanner onOpenLogin={() => navigate("/dolls")} /> // добавить открытие модалки
      ) : (
        ""
      )}

      {isLoading ? (
        <div
          className="wishlist-grid"
          aria-busy="true"
          aria-label="Загрузка избранного"
        >
          {Array.from({ length: 6 }, (_, i) => (
            <PatternCardSkeleton key={i} />
          ))}
        </div>
      ) : isError ? (
        <Notice
          variant="error"
          message="Не удалось загрузить избранные выкройки. Проверьте соединение."
        />
      ) : items.length === 0 ? (
        <>
          <Notice
            message="Список избранного пуст"
            action={{
              label: "Назад к выкройкам",
              onClick: () => navigate("/catalog"),
            }}
          />
        </>
      ) : filteredItems.length === 0 ? (
        <Notice
          message={`По запросу «${searchQuery.trim()}» ничего не найдено.`}
        />
      ) : (
        <div className="wishlist-grid">
          {filteredItems.map((item: PatternItem) => (
            <PatternCard
              key={item.id}
              pattern={item}
              onOpenPattern={handleOpenPattern}
            />
          ))}
        </div>
      )}
    </div>
  );
});

Wishlist.displayName = "Wishlist";
