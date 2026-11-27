import { Router } from "express";
import prisma from "../db.js";
import type { Prisma } from "@prisma/client";

const router = Router();

const PATTERN_INCLUDE = {
  dolls: {
    include: {
      category: true,
    },
    orderBy: { id: "asc" as const },
  },
};

/**
 * GET /api/patterns
 * Возвращает список выкроек из базы данных
 * Поддерживает фильтрацию:
 *  - ?category=girls-1-6 (по slug категории)
 *  - ?dollId=2 (выкройки, которые подходят конкретной кукле)
 *  - ?search=боди (поиск по названию или кукле)
 */
router.get("/", async (req, res, next) => {
  try {
    const { category, dollId, search } = req.query;

    const where: Prisma.PatternWhereInput = {};

    const dollConditions: Prisma.DollWhereInput[] = [];
    if (category && category !== "all") {
      dollConditions.push({
        category: {
          slug: String(category),
        },
      });
    }

    if (dollId) {
      const parsedDollId = parseInt(String(dollId), 10);
      if (!isNaN(parsedDollId) && parsedDollId > 0) {
        dollConditions.push({
          id: parsedDollId,
        });
      }
    }

    if (dollConditions.length > 0) {
      where.dolls = {
        some: {
          AND: dollConditions,
        },
      };
    }

    if (search && String(search).trim()) {
      const q = String(search).trim();
      where.OR = [
        { title: { contains: q } },
        {
          dolls: {
            some: {
              OR: [
                { nameRu: { contains: q } },
                { nameEn: { contains: q } },
              ],
            },
          },
        },
      ];
    }

    const patterns = await prisma.pattern.findMany({
      where,
      include: PATTERN_INCLUDE,
      orderBy: { id: "asc" },
    });

    return res.json({
      total: patterns.length,
      items: patterns,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/patterns/:id
 * Возвращает детальные данные выкройки со списком подходящих кукол
 */
router.get("/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id) || id <= 0) {
      return res.status(400).json({
        error: "InvalidID",
        message: "Некорректный ID выкройки",
      });
    }

    const pattern = await prisma.pattern.findUnique({
      where: { id },
      include: PATTERN_INCLUDE,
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

export default router;
