// src/utils/catalogPaths.ts
// Адреса страниц каталога: /catalog, /catalog/:slug, /catalog/:slug/:dollSlug
import { toDollSlug } from "@/utils/toDollSlug.ts";

export const CATALOG_PATH = "/catalog";

export const categoryPath = (slug: string): string => `${CATALOG_PATH}/${slug}`;

export const dollPath = (slug: string, dollNameEn: string): string =>
  `${categoryPath(slug)}/${toDollSlug(dollNameEn)}`;
