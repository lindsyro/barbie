import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Notice, PageHeaderBar } from "@/modules/components/index.ts";
import type { BreadcrumbItem } from "@/modules/components/PageHeaderBar/components/Breadcrumbs/Breadcrumbs.tsx";
import type { PatternItem } from "@shared/types/patterns";
import { usePatterns } from "@/api/patterns.ts";
import { filterPatterns } from "./utils/filterPatterns.ts";
import { PatternCard } from "./components/PatternCard/PatternCard";
import { PatternCardSkeleton } from "./components/PatternCardSkeleton/PatternCardSkeleton";
import "./catalog.css";

/** Страница не принимает пропсов: данные берутся из адреса и из React Query */
export const Catalog = () => {
  const navigate = useNavigate();

  // Раздел и кукла берутся из адреса: /catalog, /catalog/:slug, /catalog/:slug/:dollId
  const { slug, dollId: dollIdParam } = useParams<{
    slug?: string;
    dollId?: string;
  }>();
  const dollId =
    dollIdParam !== undefined && Number.isInteger(Number(dollIdParam))
      ? Number(dollIdParam)
      : undefined;

  // Выкройки загружаются один раз и кэшируются: переключение разделов мгновенное
  const { data: patterns = [], isLoading, isError, refetch } = usePatterns();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredPatterns = filterPatterns(patterns, {
    activeCategory: slug,
    activeDollId: dollId,
    searchQuery,
  });

  // Названия раздела и куклы берём из самих выкроек (в меню попадают
  // только разделы и куклы, у которых есть выкройки, так что они найдутся)
  const allDolls = patterns.flatMap((pattern) => pattern.dolls);
  const doll =
    dollId !== undefined ? allDolls.find((d) => d.id === dollId) : undefined;
  const category = slug
    ? allDolls.find((d) => d.category.slug === slug)?.category
    : undefined;

  const baseTitle = doll?.nameRu ?? category?.name ?? "Каталог выкроек";

  const breadcrumbItems: BreadcrumbItem[] = [{ label: "Главная", to: "/" }];
  if (category || doll) {
    breadcrumbItems.push({ label: "Каталог", to: "/catalog" });
  }
  if (doll && category) {
    breadcrumbItems.push({
      label: category.name,
      to: `/catalog/${category.slug}`,
    });
  }

  // const hasActiveFilters = Boolean(slug) || searchQuery.trim() !== "";

  // const handleResetFilters = () => {
  //   setSearchQuery("");
  //   navigate("/catalog");
  // };

  const handleOpenPattern = (pattern: PatternItem) => {
    navigate(`/patterns/${pattern.id}`);
  };

  return (
    <div className="page-container catalog-page">
      <PageHeaderBar
        breadcrumb={doll?.nameRu ?? category?.name ?? "Каталог"}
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
