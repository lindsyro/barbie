import { Router } from "express";
import prisma from "../db.js";
import type { DollItem, DollDetailItem } from "@shared/types/dolls.js";

const router = Router();

/**
 * GET /api/dolls
 * Возвращает полный список кукол в виде массива DollItem[]
 */
router.get("/", async (_req, res, next) => {
  try {
    const dolls = (await prisma.doll.findMany({
      include: {
        category: true,
      },
      orderBy: { id: "asc" },
    })) as unknown as DollItem[];

    return res.json(dolls);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/dolls/:id
 * Получение информации о конкретной кукле по ID
 */
router.get("/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      return res.status(400).json({
        error: "ValidationError",
        message: "Некорректный ID куклы",
      });
    }

    const doll = (await prisma.doll.findUnique({
      where: { id },
      include: {
        category: true,
        patterns: {
          orderBy: { id: "asc" },
        },
      },
    })) as unknown as DollDetailItem | null;

    if (!doll) {
      return res.status(404).json({
        error: "NotFound",
        message: `Кукла с ID ${id} не найдена`,
      });
    }

    return res.json(doll);
  } catch (err) {
    next(err);
  }
});

export default router;
