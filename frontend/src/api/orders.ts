/**
 * API-клиент и React-Query хуки для заказов и купленных выкроек
 */

import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { getJson, getJsonOrNull, sendJson } from "./http.ts";
import { cartKeys } from "./patternLists.ts";

/* -------------------------------------------------------------------------- */
/* Типы                                                                       */
/* -------------------------------------------------------------------------- */
export interface PurchasedPatternItem {
  id: number;
  patternId: number;
  title: string;
  rating: number;
  doll: string;
  price: number;
  format: string;
  downloadUrl: string;
  orderId: string;
  purchasedAt: string;
  dolls?: unknown[];
}

export interface PurchasedOrdersResponse {
  total: number;
  ordersCount: number;
  items: PurchasedPatternItem[];
}

export interface OrderItemRecord {
  id: number;
  patternId: number;
  title: string;
  doll: string;
  price: number;
  format: string;
  downloadUrl?: string;
}

export interface OrderRecord {
  id: string;
  status: "pending" | "paid" | string;
  paymentMethod?: string;
  promoCode?: string | null;
  discountAmount?: number;
  totalAmount: number;
  currency: string;
  createdAt: string;
  items: OrderItemRecord[];
}

export interface OrdersListResponse {
  total: number;
  orders: OrderRecord[];
}

export interface CreateOrderPayload {
  items?: Array<{ patternId?: number; id?: number }>;
  paymentMethod?: string;
  promoCode?: string | null;
}

/* -------------------------------------------------------------------------- */
/* Query keys                                                                 */
/* -------------------------------------------------------------------------- */
export const orderKeys = {
  all: ["orders"] as const,
  list: () => [...orderKeys.all, "list"] as const,
  detail: (id: string) => [...orderKeys.all, "detail", id] as const,
  purchased: () => [...orderKeys.all, "purchased"] as const,
};

/* -------------------------------------------------------------------------- */
/* Fetch-функции                                                              */
/* -------------------------------------------------------------------------- */

/** Получить список всех заказов пользователя – GET /api/orders */
export async function fetchOrders(
  signal: AbortSignal,
): Promise<OrdersListResponse> {
  return getJson<OrdersListResponse>(
    "/api/orders",
    "Не удалось загрузить список заказов",
    signal,
  );
}

/** Получить детали конкретного заказа – GET /api/orders/:id */
export async function fetchOrderById(
  id: string,
  signal: AbortSignal,
): Promise<OrderRecord | null> {
  return getJsonOrNull<OrderRecord>(
    `/api/orders/${encodeURIComponent(id)}`,
    `Не удалось загрузить заказ #${id}`,
    signal,
  );
}

/** Получить купленные выкройки пользователя – GET /api/orders/purchased */
export async function fetchPurchasedPatterns(
  signal: AbortSignal,
): Promise<PurchasedOrdersResponse> {
  return getJson<PurchasedOrdersResponse>(
    "/api/orders/purchased",
    "Не удалось загрузить купленные выкройки",
    signal,
  );
}

/** Создать заказ – POST /api/orders */
export async function createOrder(
  payload: CreateOrderPayload = {},
): Promise<{ message: string; order: OrderRecord }> {
  return sendJson<{ message: string; order: OrderRecord }>(
    "POST",
    "/api/orders",
    "Не удалось оформить заказ",
    payload,
  );
}

/** Тестовая оплата заказа – POST /api/orders/:id/mock-pay */
export async function mockPayOrder(
  orderId: string,
): Promise<{ message: string; order: OrderRecord }> {
  return sendJson<{ message: string; order: OrderRecord }>(
    "POST",
    `/api/orders/${encodeURIComponent(orderId)}/mock-pay`,
    "Не удалось подтвердить оплату заказа",
  );
}

/* -------------------------------------------------------------------------- */
/* Query-options (можно использовать в prefetch, loaders и пр.)               */
/* -------------------------------------------------------------------------- */
export const ordersQueryOptions = () =>
  queryOptions({
    queryKey: orderKeys.list(),
    queryFn: ({ signal }) => fetchOrders(signal),
    staleTime: 60 * 1000,
  });

export const orderQueryOptions = (id: string) =>
  queryOptions({
    queryKey: orderKeys.detail(id),
    queryFn: ({ signal }) => fetchOrderById(id, signal),
    staleTime: 60 * 1000,
  });

export const purchasedPatternsQueryOptions = () =>
  queryOptions({
    queryKey: orderKeys.purchased(),
    queryFn: ({ signal }) => fetchPurchasedPatterns(signal),
    staleTime: 60 * 1000,
  });

/* -------------------------------------------------------------------------- */
/* Хуки (React-Query)                                                         */
/* -------------------------------------------------------------------------- */

/** Список заказов пользователя. Хук активен только при `enabled = true`. */
export function useOrders(enabled = true) {
  return useQuery({
    ...ordersQueryOptions(),
    enabled,
  });
}

/** Детали конкретного заказа. Хук активен только если `id` непустой. */
export function useOrder(id: string | undefined) {
  return useQuery({
    ...orderQueryOptions(id ?? ""),
    enabled: Boolean(id),
  });
}

/** Купленные выкройки пользователя. Хук активен только при `enabled = true`. */
export function usePurchasedPatterns(enabled = true) {
  return useQuery({
    ...purchasedPatternsQueryOptions(),
    enabled,
  });
}

/** Мутация создания заказа */
export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateOrderPayload = {}) => createOrder(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.list() });
      queryClient.invalidateQueries({ queryKey: cartKeys.all });
    },
  });
}

/** Мутация тестовой оплаты заказа */
export function useMockPayOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (orderId: string) => mockPayOrder(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
      queryClient.invalidateQueries({ queryKey: cartKeys.all });
    },
  });
}
