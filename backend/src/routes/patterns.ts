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

    if (typeof category === "string" && category && category !== "all") {
      dollConditions.push({ category: { slug: category } });
    }

    if (typeof dollId === "string") {
      const parsedDollId = parseInt(dollId, 10);
      if (Number.isInteger(parsedDollId) && parsedDollId > 0) {
        dollConditions.push({ id: parsedDollId });
      }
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
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) {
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
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) {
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
        doll: true,
        rating: true,
        text: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return res.json(reviews);
  } catch (err) {
    next(err);
  }
});

export default router;
