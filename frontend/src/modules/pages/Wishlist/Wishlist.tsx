import React, { useMemo, useState } from "react";
import { useWishlistPatterns } from "@/api/patternLists";
import { useCurrentUser } from "@/api/auth";
import {
  Notice,
  PageHeaderBar,
  PatternCard,
} from "@/modules/components/index.ts";
import { PatternCardSkeleton } from "../../components/PatternCardSkeleton/PatternCardSkeleton";
import type { PatternItem } from "@shared/types/patterns";
import { WishlistGuestBanner } from "./components/WishlistGuestBanner";
import { useNavigate } from "react-router";
import { filterPatterns } from "../Catalog/utils/filterPatterns";

import "./wishlist.css";
import { useAuthModalStore } from "@/store/authModalStore";

export const Wishlist: React.FC = React.memo(() => {
  const { items, isLoading, isError } = useWishlistPatterns();
  const { data: user, isLoading: isUserLoading } = useCurrentUser();
  const [searchQuery, setSearchQuery] = useState("");
  const openLogin = useAuthModalStore((s) => s.openLogin);
  const navigate = useNavigate();

  const isLoggedIn = Boolean(user);

  function handleOpenPattern(): void {
    console.log("open pattern");
  }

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

      {!isUserLoading && !isLoggedIn && items.length !== 0 && (
        <WishlistGuestBanner onOpenLogin={() => openLogin()} />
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
              label: "В каталог",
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
