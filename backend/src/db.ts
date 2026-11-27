import { PrismaClient } from "@prisma/client";

/**
 * Глобальный экземпляр PrismaClient с типизацией
 */
export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
});

export default prisma;
