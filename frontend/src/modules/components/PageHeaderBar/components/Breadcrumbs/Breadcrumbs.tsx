import React from "react";
import { Link } from "react-router";
import "./breadcrumbs.css";

export interface BreadcrumbItem {
  label: string;
  to: string;
}

export interface BreadcrumbsProps {
  items?: BreadcrumbItem[];
  current?: string;
  className?: string;
}

const DEFAULT_ITEMS: BreadcrumbItem[] = [{ label: "Главная", to: "/" }];

export const Breadcrumbs = React.memo(function Breadcrumbs({
  items = DEFAULT_ITEMS,
  current,
  className,
}: BreadcrumbsProps) {
  return (
    <nav
      className={className ? `breadcrumbs ${className}` : "breadcrumbs"}
      aria-label="Хлебные крошки"
    >
      <ol className="breadcrumbs__list">
        {items.map((item, index) => (
          <React.Fragment key={`${item.to}-${index}`}>
            {index > 0 && (
              <span className="breadcrumbs__sep" aria-hidden="true">
                /
              </span>
            )}
            <Link to={item.to} className="breadcrumbs__link">
              {item.label}
            </Link>
          </React.Fragment>
        ))}
        {current && (
          <>
            <span className="breadcrumbs__sep" aria-hidden="true">
              /
            </span>
            <span className="breadcrumbs__current" aria-current="page">
              {current}
            </span>
          </>
        )}
      </ol>
    </nav>
  );
});

Breadcrumbs.displayName = "Breadcrumbs";
