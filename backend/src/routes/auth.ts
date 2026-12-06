// backend/src/routes/auth.ts
import { Router } from "express";
import crypto from "node:crypto";
import prisma from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { createSession, hashToken } from "../utils/token.js";
import { mergeGuestData } from "../utils/guest.js";

const router = Router();

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function verifyPassword(password: string, salt: string, originalHash: string): boolean {
  const a = Buffer.from(hashPassword(password, salt), "hex");
  const b = Buffer.from(originalHash, "hex");
  // timingSafeEqual бросает исключение при разной длине буферов
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * POST /api/auth/register
 * Регистрация нового пользователя
 */
router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};

    const trimmedName = typeof name === "string" ? name.trim() : "";
    const trimmedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!trimmedName) {
      return res.status(400).json({ error: "ValidationError", message: "Укажите ваше имя" });
    }

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      return res.status(400).json({ error: "ValidationError", message: "Введите корректный адрес электронной почты" });
    }

    if (!password || typeof password !== "string" || password.length < 6) {
      return res.status(400).json({
        error: "ValidationError",
        message: "Пароль должен содержать как минимум 6 символов",
      });
    }

    // Проверка уникальности email
    const existingUser = await prisma.user.findUnique({
      where: { email: trimmedEmail },
    });
    if (existingUser) {
      return res.status(409).json({
        error: "Conflict",
        message: "Пользователь с таким email уже зарегистрирован",
      });
    }

    const salt = crypto.randomBytes(16).toString("hex");
    const passwordHash = hashPassword(password, salt);

    const newUser = await prisma.user.create({
      data: {
        email: trimmedEmail,
        name: trimmedName,
        passwordHash,
        salt,
      },
    });

    const token = await createSession(newUser.id);
    await mergeGuestData(newUser.id, req.headers["x-guest-id"]);

    return res.status(201).json({
      message: "Регистрация прошла успешно",
      token,
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        createdAt: newUser.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/auth/login
 * Авторизация по email и паролю
 */
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    const trimmedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!trimmedEmail || !password || typeof password !== "string") {
      return res.status(400).json({
        error: "ValidationError",
        message: "Укажите email и пароль",
      });
    }

    const user = await prisma.user.findUnique({
      where: { email: trimmedEmail },
    });

    if (!user || !verifyPassword(password, user.salt, user.passwordHash)) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "Неверный адрес электронной почты или пароль",
      });
    }

    const token = await createSession(user.id);
    await mergeGuestData(user.id, req.headers["x-guest-id"]);

    return res.json({
      message: "Успешная авторизация",
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/auth/me
 * Получение профиля текущего пользователя
 */
router.get("/me", requireAuth, async (req, res) => {
  return res.json({
    user: req.user,
  });
});

/**
 * POST /api/auth/logout
 * Завершение сессии (удаление по хешу токена)
 */
router.post("/logout", requireAuth, async (req, res, next) => {
  try {
    if (req.token) {
      await prisma.session.deleteMany({
        where: { tokenHash: hashToken(req.token) },
      });
    }
    return res.json({ message: "Сессия завершена" });
  } catch (err) {
    next(err);
  }
});

export default router;