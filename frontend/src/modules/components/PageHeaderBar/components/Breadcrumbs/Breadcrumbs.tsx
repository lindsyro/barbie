import React from "react";
import { Link } from "react-router";
import "./breadcrumbs.css";

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}
// почему тут функция?
export const Breadcrumbs = React.memo(function Breadcrumbs({
  items,
  className,
}: BreadcrumbsProps) {
  if (items.length === 0) return null;

  return (
    <nav
      className={className ? `breadcrumbs ${className}` : "breadcrumbs"}
      aria-label="Хлебные крошки"
    >
      <ol className="breadcrumbs__list">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li
              key={`${item.to ?? item.label}-${index}`}
              className="breadcrumbs__item"
            >
              {isLast || !item.to ? (
                <span className="breadcrumbs__current" aria-current="page">
                  {item.label}
                </span>
              ) : (
                <Link to={item.to} className="breadcrumbs__link">
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
});
