import { toDollSlug } from "@/utils/toDollSlug";
import type { DollItem } from "@shared/types/dolls";

export function getCatalogDollPath(
  doll: Pick<DollItem, "nameEn" | "category">,
): string {
  const dollSlug = toDollSlug(doll.nameEn);
  const categorySlug = doll.category?.slug;

  return `/catalog/${categorySlug}/${dollSlug}`;
}