import type { FC } from "react";

import {
  Breadcrumbs,
  type BreadcrumbItem,
} from "./components/Breadcrumbs/Breadcrumbs";
import { PageHeader } from "./components/PageHeader/PageHeader";
import { SearchInput } from "./components/SearchInput/SearchInput";

import "./pageHeaderBar.css";

const ROOT: BreadcrumbItem = { label: "Главная", to: "/" };

export interface PageHeaderSearch {
  /** Значение строки поиска (состояние хранит родитель) */
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export interface PageHeaderBarProps {
  /** Цепочка перед текущей страницей; по умолчанию только «Главная» */
  breadcrumbItems?: BreadcrumbItem[];
  /** Заголовок страницы */
  title: string;
  /** Если не передан, строка поиска не показывается */
  search?: PageHeaderSearch;
}

export const PageHeaderBar: FC<PageHeaderBarProps> = ({
  breadcrumbItems,
  title,
  search,
}) => {
  const items = breadcrumbItems
    ? [ROOT, ...breadcrumbItems]
    : [ROOT, { label: title }];

  return (
    <>
      {/* Верхняя строка: хлебные крошки слева, компактный поиск справа */}
      <div className="page-top-bar">
        <Breadcrumbs items={items} />
        {search && (
          <SearchInput
            value={search.value}
            onChange={search.onChange}
            placeholder={search.placeholder}
          />
        )}
      </div>

      {/* Заголовок страницы */}
      <PageHeader title={title} />
    </>
  );
};
