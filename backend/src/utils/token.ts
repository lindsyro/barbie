import crypto from "node:crypto";
import prisma from "../db.js";

/** Срок жизни сессии */
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 дней

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

/** Создаёт сессию, в базе лежит только хеш. Возвращает исходный токен для клиента. */
export async function createSession(userId: string): Promise<string> {
  const token = crypto.randomBytes(32).toString("hex");
  await prisma.session.create({
    data: {
      tokenHash: hashToken(token),
      userId,
      expiresAt: new Date(Date.now() + SESSION_TTL_MS),
    },
  });
  return token;
}
