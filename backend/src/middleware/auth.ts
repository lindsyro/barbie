// backend/src/middleware/auth.ts
import type { Request, Response, NextFunction } from "express";
import prisma from "../db.js";
import { hashToken } from "../utils/token.js";

/**
 * Middleware для извлечения пользователя из Bearer токена
 */
export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers.authorization || "";
    let token: string | null = null;

    if (authHeader.startsWith("Bearer ")) {
      token = authHeader.slice(7).trim();
    } else if (req.headers["x-auth-token"]) {
      token = String(req.headers["x-auth-token"]).trim();
    }

    if (token) {
      const session = await prisma.session.findUnique({
        where: { tokenHash: hashToken(token) },
        include: { user: true },
      });

      if (session) {
        if (session.expiresAt <= new Date()) {
          // Сессия истекла: удаляем и считаем пользователя гостем
          await prisma.session.deleteMany({ where: { id: session.id } });
        } else if (session.user) {
          req.user = {
            id: session.user.id,
            email: session.user.email,
            name: session.user.name,
            createdAt: session.user.createdAt,
          };
          req.token = token; // исходный токен, хешируется при logout
        }
      }
    }
  } catch (err) {
    console.error("Ошибка аутентификации:", err);
  }

  next();
}

/**
 * Middleware для защиты маршрутов (требует обязательной авторизации)
 */
export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (!req.user) {
    res.status(401).json({
      error: "Unauthorized",
      message: "Для выполнения этого действия необходимо войти в аккаунт",
    });
    return;
  }
  next();
}

/**
 * Вспомогательная функция для получения идентификатора владельца данных
 * (для авторизованных — user.id, для гостей — "guest-<x-guest-id>")
 */
export function getContextId(req: Request): string | null {
  if (req.user?.id) {
    return req.user.id;
  }
  const guestId = req.headers["x-guest-id"];
  return typeof guestId === "string" && guestId.trim()
    ? `guest-${guestId.trim()}`
    : null;
}
