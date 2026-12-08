// src/hooks/useFooter.ts
import { useMemo } from "react";
import {
  FOOTER_BRAND_TEXT,
  FOOTER_CATALOG_TITLE,
  FOOTER_LEGAL_LINKS,
  FOOTER_SOCIAL,
  FOOTER_STATIC_COLUMNS,
  FOOTER_SUPPORT,
  type FooterColumnData,
} from "./footerData"; // поправьте путь под вашу структуру
import { CATALOG_PATH, categoryPath } from "@/modules/pages/Catalog/utils/catalogPaths";
import { useCatalogCategories } from "./useCatalogCategories";

/**
 * Данные футера. Сейчас это константы + колонка с категориями из каталога.
 * Когда понадобится админка, достаточно заменить константы ответом сервера:
 * компонент Footer менять не придётся.
 */
export function useFooter() {
  const categories = useCatalogCategories();

  const linkColumns = useMemo<FooterColumnData[]>(() => {
    // Категория без выкроек сюда не попадает; если выкроек нет совсем, колонки не будет
    const catalogColumn: FooterColumnData[] =
      categories.length > 0
        ? [
            {
              title: FOOTER_CATALOG_TITLE,
              links: [
                { label: "Все выкройки каталога", url: CATALOG_PATH },
                ...categories.map((cat) => ({
                  label: cat.name,
                  url: categoryPath(cat.slug),
                })),
              ],
            },
          ]
        : [];

    return [...catalogColumn, ...FOOTER_STATIC_COLUMNS];
  }, [categories]);

  return {
    brandText: FOOTER_BRAND_TEXT,
    linkColumns,
    social: FOOTER_SOCIAL,
    support: FOOTER_SUPPORT,
    legalLinks: FOOTER_LEGAL_LINKS,
  };
}
