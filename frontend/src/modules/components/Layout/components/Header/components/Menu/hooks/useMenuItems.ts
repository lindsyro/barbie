// Menu/useMenuItems.ts
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getJson } from "@/api/http";
import { usePatterns } from "@/api/patterns";
import type { PatternItem } from "@shared/types/patterns";
import {
  CATALOG_PATH,
  categoryPath,
  dollPath,
} from "@/modules/pages/Catalog/utils/catalogPaths.ts";
import type { MenuItem } from "@shared/types/menu";

const EMPTY: MenuItem[] = [];

/**
 * Подменю каталога: категории и куклы, у которых есть выкройки.
 * Берётся из тех же выкроек, что показывает каталог, поэтому категория
 * без выкроек в меню не появится.
 */
function buildCatalogChildren(patterns: PatternItem[]): MenuItem[] {
  const categories = new Map<
    string,
    { name: string; order: number; dolls: Map<number, MenuItem> }
  >();

  for (const pattern of patterns) {
    for (const doll of pattern.dolls) {
      const { slug, name } = doll.category;

      let category = categories.get(slug);
      if (!category) {
        category = {
          name,
          // Если категория отдаёт displayOrder, учитываем его
          order: (doll.category as { displayOrder?: number }).displayOrder ?? 0,
          dolls: new Map(),
        };
        categories.set(slug, category);
      }

      if (!category.dolls.has(doll.id)) {
        category.dolls.set(doll.id, {
          id: `doll-${doll.id}`,
          label: doll.nameRu || doll.nameEn,
          href: dollPath(slug, doll.nameEn),
          description: doll.nameEn !== doll.nameRu ? doll.nameEn : undefined,
        });
      }
    }
  }

  if (categories.size === 0) return [];

  const categoryItems: MenuItem[] = [...categories.entries()]
    .sort(
      ([, a], [, b]) => a.order - b.order || a.name.localeCompare(b.name, "ru"),
    )
    .map(([slug, category]) => ({
      id: slug,
      label: category.name,
      href: categoryPath(slug),
      children: [
        {
          id: `${slug}-all`,
          label: "Все выкройки раздела",
          href: categoryPath(slug),
        },
        ...Array.from(category.dolls.values()),
      ],
    }));

  return [
    { id: "all-patterns", label: "Все выкройки каталога", href: CATALOG_PATH },
    ...categoryItems,
  ];
}

/** Основные пункты из базы + подменю каталога из выкроек */
export function useMenuItems(): MenuItem[] {
  const { data: rows } = useQuery({
    queryKey: ["menu"],
    queryFn: ({ signal }) =>
      getJson<MenuItem[]>("/api/menu", "Ошибка загрузки меню", signal),
    staleTime: 5 * 60 * 1000,
  });
  const { data: patterns } = usePatterns();

  const catalogChildren = useMemo(
    () => buildCatalogChildren(patterns ?? []),
    [patterns],
  );

  return useMemo(
    () =>
      (rows ?? EMPTY).map((item) =>
        item.isDynamic && catalogChildren.length > 0
          ? { ...item, children: catalogChildren }
          : item,
      ),
    [rows, catalogChildren],
  );
}
