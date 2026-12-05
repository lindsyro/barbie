import { Router } from "express";
import prisma from "../db.js";
import { getContextId } from "../middleware/auth.js";

const router = Router();

interface WishlistItemBasic {
  patternId: number;
}

function formatWishlist(items: WishlistItemBasic[]) {
  const patternsList = items.map((it) => ({
    id: it.patternId,
    patternId: it.patternId,
  }));
  return {
    total: patternsList.length,
    items: patternsList,
  };
}

async function getUserWishlist(contextId: string, userId?: string): Promise<number[]> {
  const rows = await prisma.wishlistItem.findMany({
    where: {
      OR: [
        { contextId },
        ...(userId ? [{ userId }] : []),
      ],
    },
    select: { patternId: true },
    orderBy: { id: "desc" },
  });

  return rows.map((row) => row.patternId);
}

/**
 * GET /api/wishlist
 * Список избранного пользователя
 */
router.get("/", async (req, res, next) => {
  try {
    const contextId = getContextId(req);
    if (!contextId) {
      return res.json({items: []});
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
        message: "Требуется авторизация или гостевая сессия",
      });
    }

    const { patternId } = req.body || {};
    const numId = Number(patternId);

    if (isNaN(numId) || numId <= 0) {
      return res.status(400).json({
        error: "ValidationError",
        message: "Некорректный ID выкройки",
      });
    }

    const existing = await prisma.wishlistItem.findFirst({
      where: {
        patternId: numId,
        OR: [{ contextId }, { userId: req.user?.id }],
      },
    });

    let message = "";
    if (existing) {
      await prisma.wishlistItem.delete({
        where: { id: existing.id },
      });
      message = "Выкройка удалена из избранного";
    } else {
      await prisma.wishlistItem.create({
        data: {
          contextId,
          userId: req.user?.id || null,
          patternId: numId,
        },
      });
      message = "Выкройка добавлена в избранное";
    }

    const wishlist = await getUserWishlist(contextId, req.user?.id);
    return res.json({
      message,
      inWishlist: !existing,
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
      return res.json({items: []});
    }

    const patternId = Number(req.params.patternId);
    if (isNaN(patternId) || patternId <= 0) {
      return res.status(400).json({ error: "Некорректный ID" });
    }

    await prisma.wishlistItem.deleteMany({
      where: {
        patternId,
        OR: [{ contextId }, { userId: req.user?.id }],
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
