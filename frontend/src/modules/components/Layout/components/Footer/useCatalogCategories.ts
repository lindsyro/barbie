import { usePatterns } from "@/api/patterns";
import type { PatternItem } from "@shared/types/patterns";
import { useMemo } from "react";


export interface CatalogDoll {
  id: number;
  label: string;
  nameEn: string;
  description?: string;
}

export interface CatalogCategory {
  slug: string;
  name: string;
  order: number;
  dolls: CatalogDoll[];
}

/**
 * Категории и куклы, у которых есть выкройки: те же данные, что показывает каталог.
 * Категория без выкроек в результат не попадает.
 */
export function buildCatalogCategories(patterns: PatternItem[]): CatalogCategory[] {
  const bySlug = new Map<string, CatalogCategory & { dollMap: Map<number, CatalogDoll> }>();

  for (const pattern of patterns) {
    for (const doll of pattern.dolls) {
      const { slug, name } = doll.category;

      let category = bySlug.get(slug);
      if (!category) {
        category = {
          slug,
          name,
          // Если категория отдаёт displayOrder, учитываем его
          order: (doll.category as { displayOrder?: number }).displayOrder ?? 0,
          dolls: [],
          dollMap: new Map(),
        };
        bySlug.set(slug, category);
      }

      if (!category.dollMap.has(doll.id)) {
        category.dollMap.set(doll.id, {
          id: doll.id,
          label: doll.nameRu || doll.nameEn,
          nameEn: doll.nameEn,
          description: doll.nameEn !== doll.nameRu ? doll.nameEn : undefined,
        });
      }
    }
  }

  return [...bySlug.values()]
    .map(({ dollMap, ...category }) => ({ ...category, dolls: Array.from(dollMap.values()) }))
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, "ru"));
}

/** Один источник категорий для меню и футера (общий кэш react-query) */
export function useCatalogCategories(): CatalogCategory[] {
  const { data: patterns } = usePatterns();
  return useMemo(() => buildCatalogCategories(patterns ?? []), [patterns]);
}