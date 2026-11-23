/**
 * API взаимодействия с заказами и купленными выкройками
 */

import { getStoredToken, getStoredUser } from "./auth.ts";
import {
  type CatalogPatternItem,
  findCachedPatternById,
  mapDbPatternToCatalogItem,
} from "./patterns.ts";

export interface PurchasedPattern {
  id: string;
  patternId: number;
  orderId: string;
  purchasedAt: string;
  downloadUrl: string;
  format: string;
  pricePaid: number;
  pattern: CatalogPatternItem;
}

export interface PurchasedPatternsResponse {
  total: number;
  items: PurchasedPattern[];
  ordersCount: number;
}

export interface OrderItemData {
  id?: string;
  patternId: number;
  title: string;
  doll: string;
  price: number;
  format: string;
  downloadUrl: string;
}

export interface OrderData {
  id: string;
  userId?: string | null;
  userEmail: string;
  userName: string;
  status: string;
  paymentMethod: string;
  totalAmount: number;
  currency: string;
  createdAt: string;
  items: OrderItemData[];
}

export interface CreateOrderItemPayload {
  id: number;
  patternId?: number;
  title?: string;
  price?: number;
  doll?: string;
}

export interface CreateOrderPayload {
  items?: CreateOrderItemPayload[];
  paymentMethod?: string;
}

export interface CreateOrderResponse {
  message: string;
  order: OrderData;
}

interface RawPurchasedItem {
  id?: string;
  patternId?: number;
  orderId?: string;
  purchasedAt?: string;
  downloadUrl?: string;
  format?: string;
  pricePaid?: number;
  price?: number;
  title?: string;
  pattern?: {
    id: number;
    title: string;
    price: number;
    dolls?: Array<{
      id: number;
      fileName: string;
      nameEn: string;
      nameRu: string;
      height: number;
      categoryId: number;
    }>;
  };
}

const API_BASE =
  import.meta.env.VITE_API_URL ||
  (typeof window !== "undefined" && window.location.hostname === "localhost"
    ? "http://localhost:3001"
    : "");

function isStaticHosting(): boolean {
  if (typeof window === "undefined") return false;
  return window.location.hostname.endsWith("github.io") || window.location.protocol === "file:";
}

/* ==========================================================================
   Универсальные хелперы localStorage
   ========================================================================== */

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

const getUserOrdersKey = (userId: string) => `goose_orders_${userId}`;
const getStoredOrders = (userId: string) => readStorage<OrderData[]>(getUserOrdersKey(userId), []);
const saveStoredOrder = (userId: string, order: OrderData) =>
  writeStorage(getUserOrdersKey(userId), [order, ...getStoredOrders(userId)]);

/* ==========================================================================
   Преобразование данных и сетевой слой
   ========================================================================== */

function toPurchasedPattern(
  raw: RawPurchasedItem,
  orderId: string,
  purchasedAt: string,
): PurchasedPattern {
  const pId = Number(raw.patternId || raw.pattern?.id || raw.id || 0);
  const catalogItem = raw.pattern
    ? mapDbPatternToCatalogItem(raw.pattern)
    : (findCachedPatternById(pId) ||
       mapDbPatternToCatalogItem({
         id: pId,
         title: raw.title || `Выкройка #${pId}`,
         price: raw.pricePaid ?? raw.price ?? 450,
       }));

  return {
    id: String(raw.id || `item-${pId}`),
    patternId: pId,
    orderId: String(raw.orderId || orderId),
    purchasedAt: String(raw.purchasedAt || purchasedAt),
    downloadUrl: String(raw.downloadUrl || `/downloads/patterns/${pId}-pattern.pdf`),
    format: String(raw.format || "PDF на А4 • Проверено"),
    pricePaid: Number(raw.pricePaid ?? raw.price ?? catalogItem.price),
    pattern: catalogItem,
  };
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit,
  token: string,
): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `API error: ${response.status}`);
  }

  return response.json();
}

/* ==========================================================================
   Дедупликация одновременных сетевых запросов
   ========================================================================== */

let inFlightPurchasedPromise: Promise<PurchasedPatternsResponse> | null = null;

export function clearPurchasedPatternsCache(): void {
  inFlightPurchasedPromise = null;
}

/**
 * Получить список всех купленных выкроек текущего пользователя
 */
export async function fetchPurchasedPatterns(): Promise<PurchasedPatternsResponse> {
  if (inFlightPurchasedPromise) {
    return inFlightPurchasedPromise;
  }

  inFlightPurchasedPromise = executeFetchPurchasedPatterns().finally(() => {
    inFlightPurchasedPromise = null;
  });

  return inFlightPurchasedPromise;
}

async function executeFetchPurchasedPatterns(): Promise<PurchasedPatternsResponse> {
  const token = getStoredToken();
  const user = getStoredUser();

  if (!token || !user) {
    return { total: 0, items: [], ordersCount: 0 };
  }

  const fallbackFromStorage = (): PurchasedPatternsResponse => {
    const orders = getStoredOrders(user.id).filter((o) => o.status === "paid");
    const purchasedMap = new Map<number, PurchasedPattern>();

    for (const order of orders) {
      for (const item of order.items || []) {
        if (!purchasedMap.has(item.patternId)) {
          purchasedMap.set(
            item.patternId,
            toPurchasedPattern(item, order.id, order.createdAt),
          );
        }
      }
    }

    const items = Array.from(purchasedMap.values());
    return { total: items.length, items, ordersCount: orders.length };
  };

  if (isStaticHosting() && !API_BASE) {
    return fallbackFromStorage();
  }

  try {
    const data = await apiRequest<{
      total?: number;
      ordersCount?: number;
      items?: RawPurchasedItem[];
    }>("/api/orders/purchased", { method: "GET" }, token);

    const items = (data.items || []).map((it) =>
      toPurchasedPattern(it, it.orderId || "", it.purchasedAt || new Date().toISOString()),
    );

    return {
      total: data.total ?? items.length,
      ordersCount: data.ordersCount ?? 0,
      items,
    };
  } catch {
    return fallbackFromStorage();
  }
}

/**
 * Оформить заказ выкроек
 */
export async function createOrder(payload?: CreateOrderPayload): Promise<CreateOrderResponse> {
  const token = getStoredToken();
  const user = getStoredUser();

  if (!token || !user) {
    throw new Error("Для оформления заказа необходимо войти в аккаунт");
  }

  const fallbackCreateOrder = (): CreateOrderResponse => {
    const items: OrderItemData[] = (payload?.items || []).map((it) => ({
      patternId: it.patternId || it.id,
      title: it.title || `Выкройка #${it.id}`,
      doll: it.doll || "Кукла",
      price: it.price || 450,
      format: "PDF (А4 + инструкции)",
      downloadUrl: `/downloads/patterns/${it.id}-pattern.pdf`,
    }));

    const orderId = `ORD-${Date.now().toString().slice(-6)}`;
    const totalAmount = items.reduce((sum, it) => sum + it.price, 0);

    const newOrder: OrderData = {
      id: orderId,
      userId: user.id,
      userEmail: user.email,
      userName: user.name || "Пользователь",
      status: "paid",
      paymentMethod: payload?.paymentMethod || "card",
      totalAmount,
      currency: "RUB",
      createdAt: new Date().toISOString(),
      items,
    };

    saveStoredOrder(user.id, newOrder);

    return {
      message: "Заказ успешно оформлен! Ссылки на скачивание PDF отправлены на email.",
      order: newOrder,
    };
  };

  if (isStaticHosting() && !API_BASE) {
    return fallbackCreateOrder();
  }

  try {
    return await apiRequest<CreateOrderResponse>(
      "/api/orders",
      {
        method: "POST",
        body: JSON.stringify(payload || {}),
      },
      token,
    );
  } catch (err) {
    if (isStaticHosting()) {
      return fallbackCreateOrder();
    }
    throw err;
  }
}
