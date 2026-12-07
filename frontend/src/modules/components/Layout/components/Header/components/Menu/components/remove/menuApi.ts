// import { queryOptions } from "@tanstack/react-query";
// import { getJson } from "@/api/http";

// /** Строка таблицы menu_items */
// export interface MenuItemRow {
//   id: number;
//   title: string;
//   url: string;
//   displayOrder?: number;
//   target?: string | null;
//   isVisible?: boolean;
//   isDynamic?: boolean;
// }

// function normalizeRows(data: unknown): MenuItemRow[] {
//   if (Array.isArray(data)) return data as MenuItemRow[];
//   const items = (data as { items?: unknown } | null)?.items;
//   return Array.isArray(items) ? (items as MenuItemRow[]) : [];
// }

// export const menuQueryOptions = () =>
//   queryOptions({
//     queryKey: ["menu", "items"] as const,
//     queryFn: async ({ signal }) =>
//       normalizeRows(await getJson<unknown>("/api/menu", "Ошибка загрузки меню", signal)),
//     // Меню меняется редко
//     staleTime: 10 * 60 * 1000,
//   });
