/** Приводит строку к виду для сравнения: без регистра, лишних пробелов и различия е/ё */
export const normalize = (value: string): string =>
  value.trim().toLowerCase().replace(/ё/g, "е");

/** Разбивает запрос на слова: "барби  стандарт" → ["барби", "стандарт"] */
export const toTokens = (query: string): string[] =>
  normalize(query).split(/\s+/).filter(Boolean);

/**
 * Универсальный поиск: каждое слово запроса должно найтись в тексте элемента.
 * - getText: из каких полей собирается строка для поиска;
 * - matchToken: необязательное особое правило для слова (например, рост).
 */
export function filterBySearch<T>(
  items: T[],
  query: string,
  getText: (item: T) => string,
  matchToken?: (item: T, token: string) => boolean,
): T[] {
  const tokens = toTokens(query);
  if (tokens.length === 0) return items;

  return items.filter((item) => {
    const text = normalize(getText(item));
    return tokens.every(
      (token) => text.includes(token) || matchToken?.(item, token),
    );
  });
}

/* -------------------------------------------------------------------------- */
/* Куклы                                                                      */
/* -------------------------------------------------------------------------- */

interface SearchableDoll {
  nameRu: string;
  nameEn: string;
  height: number;
  category: { name: string };
}

export const searchDolls = <T extends SearchableDoll>(
  dolls: T[],
  query: string,
): T[] =>
  filterBySearch(
    dolls,
    query,
    (d) => `${d.nameRu} ${d.nameEn} ${d.category.name}`,
    // рост ищем по началу числа: "29" найдёт 29, 29.2, но не 26.5
    (d, token) => String(d.height).startsWith(token),
  );

/* -------------------------------------------------------------------------- */
/* Выкройки                                                                   */
/* -------------------------------------------------------------------------- */

interface SearchablePattern {
  title: string;
  dolls: { nameRu: string; nameEn: string; category?: { name: string } }[];
}

/**
 * Названия выкроек часто повторяются ("Водолазка-боди" у десяти выкроек),
 * поэтому в поиск обязательно входят имена подходящих кукол.
 */
export const searchPatterns = <T extends SearchablePattern>(
  patterns: T[],
  query: string,
): T[] =>
  filterBySearch(
    patterns,
    query,
    (p) =>
      `${p.title} ${p.dolls
        .map((d) => `${d.nameRu} ${d.nameEn} ${d.category?.name ?? ""}`)
        .join(" ")}`,
  );
