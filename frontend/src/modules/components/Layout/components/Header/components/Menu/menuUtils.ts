// Menu/menuUtils.ts

import type { MenuItem } from "@shared/types/menu";

export const getItemId = (item: MenuItem): string =>
  item.id || item.href || item.label;

/** Пункт активен, если его адрес совпадает с текущим путём (или вложен в него) */
export const isItemActive = (item: MenuItem, pathname: string): boolean => {
  const path = item.href.split(/[?#]/)[0].replace(/\/+$/, "");
  if (path && (pathname === path || pathname.startsWith(`${path}/`)))
    return true;

  return Boolean(item.children?.some((child) => isItemActive(child, pathname)));
};
