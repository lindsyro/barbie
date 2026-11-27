/**
 * API-клиент и React Query хуки для работы со структурой меню
 */
import { queryOptions, useQuery } from "@tanstack/react-query";
import type { MenuItem, DbMenuItem } from "@shared/types/menu.d.ts";

export type { MenuItem, DbMenuItem };

export interface RawMenuResponse {
  total: number;
  items: DbMenuItem[];
}

const API_BASE =
  import.meta.env.VITE_API_URL ||
  (typeof window !== "undefined" && window.location.hostname === "localhost"
    ? "http://localhost:3001"
    : "");

/* -------------------------------------------------------------------------- */
/* Query keys                                                                 */
/* -------------------------------------------------------------------------- */

export const menuKeys = {
  all: ["menu"] as const,
  tree: () => [...menuKeys.all, "tree"] as const,
  raw: () => [...menuKeys.all, "raw"] as const,
};

/**
 * Загружает готовое дерево меню из базы данных (с подкатегориями кукол)
 */
export async function fetchMenuItems(): Promise<MenuItem[]> {
  try {
    const res = await fetch(`${API_BASE}/api/menu`);
    if (!res.ok) {
      throw new Error(`Ошибка загрузки меню: ${res.status}`);
    }
    const data = await res.json();
    return Array.isArray(data) ? (data as MenuItem[]) : [];
  } catch (err) {
    console.error("Не удалось получить пункты меню из базы данных:", err);
    return [];
  }
}

/**
 * Загружает исходные плоские записи меню для админ-панели
 */
export async function fetchRawMenuItems(all: boolean = true): Promise<DbMenuItem[]> {
  try {
    const url = all ? `${API_BASE}/api/menu?all=true` : `${API_BASE}/api/menu`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Ошибка загрузки меню: ${res.status}`);
    }
    const data: RawMenuResponse = await res.json();
    return Array.isArray(data.items) ? data.items : [];
  } catch (err) {
    console.error("Не удалось получить пункты меню:", err);
    return [];
  }
}

/* -------------------------------------------------------------------------- */
/* React Query options и хуки                                                  */
/* -------------------------------------------------------------------------- */

export const menuQueryOptions = () =>
  queryOptions({
    queryKey: menuKeys.tree(),
    queryFn: fetchMenuItems,
    staleTime: 5 * 60 * 1000,
  });

export function useMenu() {
  return useQuery(menuQueryOptions());
}

/**
 * Создает новый пункт меню (для админ-панели)
 */
export async function createMenuItem(data: Partial<DbMenuItem>): Promise<DbMenuItem> {
  const res = await fetch(`${API_BASE}/api/menu`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    throw new Error(`Ошибка создания пункта меню: ${res.status}`);
  }
  return res.json();
}

/**
 * Обновляет существующий пункт меню (для админ-панели)
 */
export async function updateMenuItem(id: number, data: Partial<DbMenuItem>): Promise<DbMenuItem> {
  const res = await fetch(`${API_BASE}/api/menu/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    throw new Error(`Ошибка обновления пункта меню: ${res.status}`);
  }
  return res.json();
}

/**
 * Удаляет пункт меню по ID (для админ-панели)
 */
export async function deleteMenuItem(id: number): Promise<{ success: boolean }> {
  const res = await fetch(`${API_BASE}/api/menu/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    throw new Error(`Ошибка удаления пункта меню: ${res.status}`);
  }
  return res.json();
}

/**
 * Сохраняет новый порядок пунктов меню (для админ-панели)
 */
export async function reorderMenuItems(items: { id: number; displayOrder: number }[]): Promise<DbMenuItem[]> {
  const res = await fetch(`${API_BASE}/api/menu/reorder`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items }),
  });
  if (!res.ok) {
    throw new Error(`Ошибка изменения порядка меню: ${res.status}`);
  }
  const data: { success: boolean; items: DbMenuItem[] } = await res.json();
  return data.items;
}
