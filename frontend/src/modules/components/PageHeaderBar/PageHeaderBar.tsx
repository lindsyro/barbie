import type { FC } from "react";

import { Breadcrumbs } from "./components/Breadcrumbs/Breadcrumbs";
import { PageHeader } from "./components/PageHeader/PageHeader";
import { SearchInput } from "./components/SearchInput/SearchInput";

import "./pageHeaderBar.css";

export interface PageHeaderSearch {
  /** Значение строки поиска (состояние хранит родитель) */
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export interface PageHeaderBarProps {
  /** Текущая страница в хлебных крошках */
  breadcrumb: string;
  /** Заголовок страницы */
  title: string;
  search?: PageHeaderSearch;
}

export const PageHeaderBar: FC<PageHeaderBarProps> = ({
  breadcrumb,
  title,
  search,
}) => {
  return (
    <>
      {/* Верхняя строка: хлебные крошки слева, компактный поиск справа */}
      <div className="page-top-bar">
        <Breadcrumbs current={breadcrumb} />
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
