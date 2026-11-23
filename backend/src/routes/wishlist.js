import { Router } from "express";
import prisma from "../db.js";
import { getContextId } from "../middleware/auth.js";

const router = Router();

function formatWishlist(items) {
  const patternsList = items.map((it) => ({
    id: it.patternId,
    patternId: it.patternId,
  }));
  return {
    total: patternsList.length,
    items: patternsList,
  };
}

async function getUserWishlist(contextId, userId) {
  const items = await prisma.wishlistItem.findMany({
    where: userId
      ? { OR: [{ userId }, { contextId: userId }] }
      : { contextId },
    orderBy: { addedAt: "desc" },
  });
  return formatWishlist(items);
}

/**
 * GET /api/wishlist
 * Список избранного пользователя из базы данных SQLite (ID выкроек)
 */
router.get("/", async (req, res, next) => {
  try {
    const contextId = getContextId(req);
    if (!contextId) {
      return res.json({ total: 0, items: [] });
    }

    const wishlist = await getUserWishlist(contextId, req.user?.id);
    return res.json(wishlist);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/wishlist/toggle
 * Добавить / удалить выкройку из избранного
 */
router.post("/toggle", async (req, res, next) => {
  try {
    const contextId = getContextId(req);
    if (!contextId) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "Для добавления в избранное необходимо войти в аккаунт",
      });
    }

    const { patternId } = req.body || {};
    const numId = Number(patternId);

    if (!numId || isNaN(numId)) {
      return res.status(400).json({
        error: "BadRequest",
        message: "Некорректный ID выкройки",
      });
    }

    // Проверяем, существует ли выкройка в базе данных
    const pattern = await prisma.pattern.findUnique({
      where: { id: numId },
      select: { id: true, title: true },
    });

    if (!pattern) {
      return res.status(404).json({
        error: "NotFound",
        message: "Выкройка не найдена",
      });
    }

    const existing = await prisma.wishlistItem.findUnique({
      where: {
        contextId_patternId: {
          contextId,
          patternId: numId,
        },
      },
    });

    let inWishlist = false;

    if (existing) {
      await prisma.wishlistItem.delete({
        where: { id: existing.id },
      });
      inWishlist = false;
    } else {
      await prisma.wishlistItem.create({
        data: {
          contextId,
          userId: req.user?.id || null,
          patternId: numId,
        },
      });
      inWishlist = true;
    }

    const wishlist = await getUserWishlist(contextId, req.user?.id);

    return res.json({
      inWishlist,
      message: inWishlist
        ? `Выкройка «${pattern.title}» добавлена в избранное`
        : `Выкройка «${pattern.title}» удалена из избранного`,
      wishlist,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/wishlist/sync
 * Объединение гостевого списка избранного из localStorage с базой данных пользователя
 */
router.post("/sync", async (req, res, next) => {
  try {
    const contextId = getContextId(req);
    if (!contextId || !req.user?.id) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "Требуется авторизация для синхронизации избранного",
      });
    }

    const { patternIds = [], removedPatternIds = [] } = req.body || {};
    const validIds = Array.isArray(patternIds)
      ? patternIds.map(Number).filter((id) => !isNaN(id) && id > 0)
      : [];
    const validRemovedIds = Array.isArray(removedPatternIds)
      ? removedPatternIds.map(Number).filter((id) => !isNaN(id) && id > 0)
      : [];

    const idsToUpsert = validIds.filter((id) => !validRemovedIds.includes(id));

    // Проверяем существование выкроек в БД перед upsert, чтобы исключить падение по внешнему ключу
    let safeIdsToUpsert = idsToUpsert;
    if (idsToUpsert.length > 0) {
      const existingPatterns = await prisma.pattern.findMany({
        where: { id: { in: idsToUpsert } },
        select: { id: true },
      });
      const existingSet = new Set(existingPatterns.map((p) => p.id));
      safeIdsToUpsert = idsToUpsert.filter((id) => existingSet.has(id));
    }

    // Выполняем удаление и добавление в единой транзакции
    await prisma.$transaction(async (tx) => {
      // 1. Удаляем выкройки, исключённые пользователем
      if (validRemovedIds.length > 0) {
        await tx.wishlistItem.deleteMany({
          where: {
            patternId: { in: validRemovedIds },
            OR: [{ userId: req.user.id }, { contextId: req.user.id }],
          },
        });
      }

      // 2. Добавляем / обновляем оставшиеся проверенные выкройки
      for (const patternId of safeIdsToUpsert) {
        await tx.wishlistItem.upsert({
          where: {
            contextId_patternId: {
              contextId: req.user.id,
              patternId,
            },
          },
          update: { userId: req.user.id },
          create: {
            contextId: req.user.id,
            userId: req.user.id,
            patternId,
          },
        });
      }
    });

    const wishlist = await getUserWishlist(contextId, req.user.id);

    return res.json({
      message: "Избранное синхронизировано",
      wishlist,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/wishlist/:patternId
 * Удаление выкройки из избранного
 */
router.delete("/:patternId", async (req, res, next) => {
  try {
    const contextId = getContextId(req);
    if (!contextId) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "Требуется авторизация",
      });
    }

    const numId = Number(req.params.patternId);
    if (!numId || isNaN(numId)) {
      return res.status(400).json({
        error: "BadRequest",
        message: "Некорректный ID выкройки",
      });
    }

    await prisma.wishlistItem.deleteMany({
      where: {
        patternId: numId,
        OR: [
          { contextId },
          ...(req.user?.id ? [{ userId: req.user.id }, { contextId: req.user.id }] : []),
        ],
      },
    });

    const wishlist = await getUserWishlist(contextId, req.user?.id);

    return res.json({
      message: "Выкройка удалена из избранного",
      wishlist,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
