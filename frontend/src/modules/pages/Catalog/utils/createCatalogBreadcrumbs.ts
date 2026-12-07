import type { BreadcrumbItem } from "@/modules/components/PageHeaderBar/components/Breadcrumbs/Breadcrumbs";
import { CATALOG_PATH, categoryPath } from "./catalogPaths";

export const createCatalogBreadcrumbs = (
  categoryName: string | undefined,
  categorySlug: string | undefined,
  dollName: string | undefined,
): BreadcrumbItem[] => {
  return [
    { label: "Каталог", to: CATALOG_PATH },
    ...(categoryName && categorySlug
      ? [{ label: categoryName, to: categoryPath(categorySlug) }]
      : []),
    ...(dollName ? [{ label: dollName }] : []),
  ];
};
