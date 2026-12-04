import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Notice, PageHeaderBar } from "@/modules/components/index.ts";
import type { PatternItem } from "@shared/types/patterns";
import { usePatterns } from "@/api/patterns.ts";
import { filterPatterns } from "./utils/filterPatterns.ts";
import { PatternCard } from "./components/PatternCard/PatternCard";
import { PatternCardSkeleton } from "./components/PatternCardSkeleton/PatternCardSkeleton";
import { toDollSlug } from "@/utils/toDollSlug.ts";
import { createCatalogBreadcrumbs } from "./utils/createCatalogBreadcrumbs.ts";
import "./catalog.css";

/** Страница не принимает пропсов: данные берутся из адреса и из React Query */
export const Catalog = () => {
  const navigate = useNavigate();

  // Раздел и кукла берутся из адреса: /catalog, /catalog/:slug, /catalog/:slug/:dollSlug
  const { slug, dollSlug } = useParams<{
    slug?: string;
    dollSlug?: string;
  }>();

  // Выкройки загружаются один раз и кэшируются: переключение разделов мгновенное
  const { data: patterns = [], isLoading, isError, refetch } = usePatterns();
  const [searchQuery, setSearchQuery] = useState("");

  const { category, doll, isInvalidDoll } = useMemo(() => {
    const dollsInPatterns = patterns.flatMap((pattern) => pattern.dolls);

    const foundCategory = slug
      ? dollsInPatterns.find((d) => d.category.slug === slug)?.category
      : undefined;

    const foundDoll = dollSlug
      ? dollsInPatterns.find(
          (d) =>
            (!slug || d.category.slug === slug) &&
            toDollSlug(d.nameEn) === dollSlug.toLowerCase(),
        )
      : undefined;

    return {
      category: foundCategory,
      doll: foundDoll,
      isInvalidDoll: Boolean(dollSlug) && !foundDoll,
    };
  }, [patterns, slug, dollSlug]);

  // Передаём найденный doll?.id в filterPatterns, чтобы не менять сигнатуру фильтра
  const filteredPatterns = useMemo(
    () =>
      filterPatterns(patterns, {
        activeCategory: slug,
        activeDollId: doll?.id,
        searchQuery,
      }),
    [patterns, slug, doll?.id, searchQuery],
  );

  const baseTitle = doll?.nameRu ?? category?.name ?? "Каталог выкроек";

  const breadcrumbItems = createCatalogBreadcrumbs(
    category?.name,
    category?.slug,
    doll?.nameRu,
  );

  const handleOpenPattern = (pattern: PatternItem) => {
    navigate(`/patterns/${pattern.id}`);
  };

  return (
    <div className="page-container catalog-page">
      <PageHeaderBar
        breadcrumbItems={breadcrumbItems}
        title={baseTitle}
        search={{
          value: searchQuery,
          onChange: setSearchQuery,
          placeholder: "Поиск выкройки...",
        }}
      />

      {isLoading ? (
        <div
          className="catalog-grid"
          aria-busy="true"
          aria-label="Загрузка каталога"
        >
          {Array.from({ length: 6 }, (_, i) => (
            <PatternCardSkeleton key={i} />
          ))}
        </div>
      ) : isError ? (
        <Notice
          variant="error"
          message="Не удалось загрузить выкройки. Проверьте соединение."
          action={{ label: "Повторить", onClick: () => refetch() }}
        />
      ) : isInvalidDoll ? (
        <Notice
          message={"Выкроек для этой куклы еще нет"}
          action={{
            label: "Назад к куклам",
            onClick: () => {
              setSearchQuery("");
              navigate("/dolls"); // хардкорд
            },
          }}
        />
      ) : filteredPatterns.length === 0 ? (
        <Notice
          message={`По запросу «${searchQuery.trim()}» ничего не найдено.`}
        />
      ) : (
        <div className="catalog-grid">
          {filteredPatterns.map((item) => (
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
};
