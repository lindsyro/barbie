import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { API_BASE } from "./http.ts";
import { getOrCreateGuestId } from "@/utils/getOrCreateGuestId";

/* ------------------------------------------------------------------ */
/* Типы                                                                */
/* ------------------------------------------------------------------ */

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  /** true -> токен в localStorage, false -> в sessionStorage */
  rememberMe?: boolean;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface AuthResult {
  user: User;
  token: string;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/* ------------------------------------------------------------------ */
/* Конфиг и хранение токена                                            */
/* ------------------------------------------------------------------ */

/** Мок на localStorage включается только явно: VITE_USE_MOCK_AUTH=true */
const USE_MOCK: boolean = import.meta.env.VITE_USE_MOCK_AUTH === "true";

const TOKEN_KEY = "auth_token";

export const getToken = (): string | null =>
  localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY);

const saveToken = (token: string, remember: boolean) => {
  clearToken();
  (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
};

export const clearToken = () => {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
};

/* ------------------------------------------------------------------ */
/* Запросы к бэкенду                                                   */
/*   POST /api/auth/login     {email,password}      -> {token, user}   */
/*   POST /api/auth/register  {name,email,password} -> {token, user}   */
/*   GET  /api/auth/me                              -> {user}          */
/*   POST /api/auth/logout                          -> {message}       */
/* Ошибки: {"error": "...", "message": "..."} со статусом 4xx          */
/* ------------------------------------------------------------------ */

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_BASE}/api${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      // По этому заголовку сервер переносит гостевые избранное и корзину при входе
      "x-guest-id": getOrCreateGuestId(),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });

  if (!res.ok) {
    let message = "Ошибка запроса";
    try {
      const body = await res.json();
      if (body?.message) message = body.message;
    } catch {
      /* тело не JSON — оставляем сообщение по умолчанию */
    }
    throw new ApiError(message, res.status);
  }

  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

/* ------------------------------------------------------------------ */
/* Мок (localStorage). Пароли в открытом виде — ТОЛЬКО для разработки. */
/* ------------------------------------------------------------------ */

interface MockUser extends User {
  password: string;
}

const MOCK_USERS_KEY = "mock_users";
const delay = (ms = 500) => new Promise((r) => setTimeout(r, ms));

const readMockUsers = (): MockUser[] => {
  try {
    return JSON.parse(localStorage.getItem(MOCK_USERS_KEY) ?? "[]");
  } catch {
    return [];
  }
};
const writeMockUsers = (users: MockUser[]) =>
  localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(users));

const toPublic = ({ password: _p, ...user }: MockUser): User => user;

const mockApi = {
  async login({ email, password }: LoginPayload): Promise<AuthResult> {
    await delay();
    const found = readMockUsers().find(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() &&
        u.password === password,
    );
    if (!found) throw new ApiError("Неверный email или пароль", 401);
    return { user: toPublic(found), token: found.id };
  },

  async register({
    name,
    email,
    password,
  }: RegisterPayload): Promise<AuthResult> {
    await delay();
    const users = readMockUsers();
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      throw new ApiError("Пользователь с таким email уже существует", 409);
    }
    const created: MockUser = {
      id: crypto.randomUUID(),
      name,
      email,
      password,
    };
    writeMockUsers([...users, created]);
    return { user: toPublic(created), token: created.id };
  },

  async me(): Promise<User> {
    await delay(150);
    const token = getToken();
    const found = readMockUsers().find((u) => u.id === token);
    if (!found) throw new ApiError("Не авторизован", 401);
    return toPublic(found);
  },

  async logout(): Promise<void> {
    await delay(150);
  },
};

/* ------------------------------------------------------------------ */
/* Публичные функции                                                   */
/* ------------------------------------------------------------------ */

export async function loginUser(payload: LoginPayload): Promise<AuthResult> {
  const result = USE_MOCK
    ? await mockApi.login(payload)
    : await request<AuthResult>("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: payload.email,
          password: payload.password,
        }),
      });
  saveToken(result.token, payload.rememberMe ?? true);
  return result;
}

export async function registerUser(
  payload: RegisterPayload,
): Promise<AuthResult> {
  const result = USE_MOCK
    ? await mockApi.register(payload)
    : await request<AuthResult>("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });
  saveToken(result.token, true);
  return result;
}

export const fetchCurrentUser = (): Promise<User> =>
  USE_MOCK
    ? mockApi.me()
    : request<{ user: User }>("/auth/me").then((res) => res.user);

export async function logoutUser(): Promise<void> {
  try {
    if (USE_MOCK) await mockApi.logout();
    else await request<void>("/auth/logout", { method: "POST" });
  } finally {
    // Локально выходим в любом случае, даже если сервер не ответил
    clearToken();
  }
}

/* ------------------------------------------------------------------ */
/* react-query хуки                                                    */
/* ------------------------------------------------------------------ */

export const AUTH_USER_KEY = ["auth", "user"] as const;

/** Текущий пользователь; null — не авторизован */
export const useCurrentUser = () =>
  useQuery<User | null>({
    queryKey: AUTH_USER_KEY,
    queryFn: async () => {
      if (!getToken()) return null;
      try {
        return await fetchCurrentUser();
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          clearToken();
          return null;
        }
        throw err;
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

/** Положить пользователя в кэш (после входа/регистрации) */
export const useSetCurrentUser = () => {
  const qc = useQueryClient();
  return (user: User | null) => {
    qc.setQueryData(AUTH_USER_KEY, user);
    // Сервер переносит гостевые записи на пользователя, поэтому перезагружаем списки
    qc.invalidateQueries({ queryKey: ["wishlist"] });
    qc.invalidateQueries({ queryKey: ["cart"] });
  };
};

export const useLogout = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: logoutUser,
    onSettled: () => {
      qc.setQueryData(AUTH_USER_KEY, null);
      // Сбрасываем данные прошлого пользователя, чтобы они не мелькали
      qc.resetQueries({ queryKey: ["wishlist"] });
      qc.resetQueries({ queryKey: ["cart"] });
    },
  });
};
