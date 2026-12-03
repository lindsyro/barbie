import type { BreadcrumbItem } from "@/modules/components/PageHeaderBar/components/Breadcrumbs/Breadcrumbs";

export const createCatalogBreadcrumbs = (
  categoryName: string | undefined,
  categurySlug: string | undefined,
  dollName: string | undefined,
): BreadcrumbItem[] => {
  return [
    { label: "Каталог", to: "/catalog" },
    ...(categoryName
      ? [{ label: categoryName, to: `/catalog/${categurySlug}` }]
      : []),
    ...(dollName ? [{ label: dollName }] : []),
  ];
};
