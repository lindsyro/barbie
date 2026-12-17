import { Router } from "express";
import prisma from "../db.js";
import type { Prisma } from "@prisma/client";

const router = Router();

/** Куклы, к которым подходит выкройка: только то, что нужно клиенту для показа */
const PATTERN_DOLLS_SELECT = {
  select: {
    id: true,
    nameRu: true,
    nameEn: true,
    category: { select: { id: true, slug: true, name: true } },
  },
  orderBy: { id: "asc" },
} satisfies Prisma.Pattern$dollsArgs;

/** Поля выкройки в списке (/api/patterns) */
const PATTERN_LIST_SELECT = {
  id: true,
  title: true,
  price: true,
  dolls: PATTERN_DOLLS_SELECT,
  description: true,
} satisfies Prisma.PatternSelect;

/** Поля одной выкройки (/api/patterns/:id): то же + файлы без внутреннего пути */
const PATTERN_DETAILS_SELECT = {
  ...PATTERN_LIST_SELECT,
  files: {
    select: { id: true, format: true, label: true, sizeBytes: true },
    orderBy: { id: "asc" },
  },
} satisfies Prisma.PatternSelect;

/** Типы ответов: их можно переиспользовать на клиенте (общий пакет типов) */
export type PatternListItem = Prisma.PatternGetPayload<{
  select: typeof PATTERN_LIST_SELECT;
}>;
export type PatternDetailsItem = Prisma.PatternGetPayload<{
  select: typeof PATTERN_DETAILS_SELECT;
}>;

function parsePositiveInt(value: unknown): number | null {
  if (typeof value !== "string" || !/^\d+$/.test(value.trim())) {
    return null;
  }
  const num = Number(value.trim());
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

/**
 * GET /api/patterns
 * Возвращает список опубликованных выкроек простым массивом.
 * Фильтры:
 *  - ?category=girls-1-6 (slug категории кукол)
 *  - ?dollId=2 (выкройки, подходящие конкретной кукле)
 */
router.get("/", async (req, res, next) => {
  try {
    const { category, dollId } = req.query;

    const where: Prisma.PatternWhereInput = { isPublished: true };
    const dollConditions: Prisma.DollWhereInput[] = [];

    if (typeof category === "string" && category.trim() && category !== "all") {
      dollConditions.push({ category: { slug: category.trim() } });
    }

    if (dollId !== undefined) {
      const parsedDollId = parsePositiveInt(dollId);
      if (!parsedDollId) {
        return res.status(400).json({
          error: "InvalidDollID",
          message: "Некорректный ID куклы",
        });
      }
      dollConditions.push({ id: parsedDollId });
    }

    if (dollConditions.length > 0) {
      where.dolls = { some: { AND: dollConditions } };
    }

    const patterns = await prisma.pattern.findMany({
      where,
      select: PATTERN_LIST_SELECT,
      orderBy: { id: "asc" },
    });

    return res.json(patterns);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/patterns/:id
 * Возвращает опубликованную выкройку со списком подходящих кукол и файлов
 */
router.get("/:id", async (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        error: "InvalidID",
        message: "Некорректный ID выкройки",
      });
    }

    const pattern = await prisma.pattern.findFirst({
      where: { id, isPublished: true },
      select: PATTERN_DETAILS_SELECT,
    });

    if (!pattern) {
      return res.status(404).json({
        error: "NotFound",
        message: `Выкройка #${id} не найдена`,
      });
    }

    return res.json(pattern);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/patterns/:id/reviews
 * Возвращает опубликованные отзывы о выкройке, новые сверху
 */
router.get("/:id/reviews", async (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        error: "InvalidID",
        message: "Некорректный ID выкройки",
      });
    }

    const reviews = await prisma.review.findMany({
      where: { patternId: id, isPublished: true },
      select: {
        id: true,
        author: true,
        rating: true,
        text: true,
        createdAt: true,
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    });

    return res.json(reviews);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/patterns/:id/reviews
 * Создаёт отзыв на выкройку от текущего авторизованного пользователя
 */
router.post("/:id/reviews", async (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        error: "InvalidID",
        message: "Некорректный ID выкройки",
      });
    }

    // Замените на ваш способ получения userId из сессии/токена
    const userId = (req as { user?: { id?: string; name?: string } }).user?.id;
    if (!userId) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "Войдите в аккаунт, чтобы оставить отзыв",
      });
    }

    const { rating, text, author } = req.body ?? {};
    const parsedRating = Number(rating);
    const cleanText = typeof text === "string" ? text.trim() : "";
    const cleanAuthor =
      typeof author === "string" && author.trim()
        ? author.trim()
        : (req as { user?: { name?: string } }).user?.name?.trim() ||
          "Покупатель";

    if (
      !Number.isInteger(parsedRating) ||
      parsedRating < 1 ||
      parsedRating > 5
    ) {
      return res.status(400).json({
        error: "InvalidRating",
        message: "Оценка должна быть целым числом от 1 до 5",
      });
    }

    if (!cleanText) {
      return res.status(400).json({
        error: "EmptyText",
        message: "Введите текст отзыва",
      });
    }

    const pattern = await prisma.pattern.findFirst({
      where: { id, isPublished: true },
      select: { id: true },
    });

    if (!pattern) {
      return res.status(404).json({
        error: "NotFound",
        message: `Выкройка #${id} не найдена`,
      });
    }

    const existing = await prisma.review.findFirst({
      where: { patternId: id, userId },
      select: { id: true },
    });

    if (existing) {
      return res.status(409).json({
        error: "ReviewAlreadyExists",
        message: "Вы уже оставили отзыв на эту выкройку",
      });
    }

    const created = await prisma.review.create({
      data: {
        patternId: id,
        userId,
        author: cleanAuthor,
        rating: parsedRating,
        text: cleanText,
        isPublished: false, // или true, если без премодерации
      },
      select: {
        id: true,
        author: true,
        rating: true,
        text: true,
        createdAt: true,
        isPublished: true,
      },
    });

    return res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

export default router;
