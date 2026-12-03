/**
 * Фильтрация выкроек для страницы каталога: раздел, кукла и текстовый поиск
 */

import { searchPatterns } from "@/utils/search.ts";

/** Всё, что нужно знать о выкройке для фильтрации и поиска */
export interface FilterablePattern {
  title: string;
  dolls: {
    id: number;
    nameRu: string;
    nameEn: string;
    category: { slug: string; name: string };
  }[];
}

export interface FilterPatternsOptions {
  /** slug раздела; undefined или "all" — без фильтра по разделу */
  activeCategory?: string;
  /** id куклы; null или undefined — без фильтра по кукле */
  activeDollId?: number | null;
  searchQuery: string;
}

export function filterPatterns<T extends FilterablePattern>(
  patterns: T[],
  { activeCategory, activeDollId, searchQuery }: FilterPatternsOptions,
): T[] {
  const categorySlug =
    activeCategory && activeCategory !== "all" ? activeCategory : undefined;
  const dollId = activeDollId ?? undefined;

  let result = patterns;

  // Раздел и кукла проверяются на одной и той же кукле: она должна быть
  // и из нужного раздела, и нужной (так же работает фильтр на сервере)
  if (categorySlug !== undefined || dollId !== undefined) {
    result = result.filter((pattern) =>
      pattern.dolls.some(
        (doll) =>
          (categorySlug === undefined || doll.category.slug === categorySlug) &&
          (dollId === undefined || doll.id === dollId),
      ),
    );
  }

  // Поиск идёт по уже отфильтрованному списку, запрос разбирается один раз
  return searchPatterns(result, searchQuery);
}
