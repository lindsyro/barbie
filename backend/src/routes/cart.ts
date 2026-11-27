import { Router } from "express";
import prisma from "../db.js";
import { getContextId } from "../middleware/auth.js";

const router = Router();

interface CartItemWithPattern {
  patternId: number;
  addedAt: Date;
  pattern: {
    id: number;
    title: string;
    price: number;
  } | null;
}

function formatCart(cartItems: CartItemWithPattern[]) {
  const items = cartItems.map((it) => ({
    patternId: it.patternId,
    id: it.patternId,
    title: it.pattern?.title,
    price: it.pattern?.price,
    addedAt: it.addedAt,
  }));

  return {
    itemsCount: items.length,
    items,
  };
}

async function getUserCart(contextId: string, userId?: string) {
  const items = await prisma.cartItem.findMany({
    where: userId
      ? { OR: [{ userId }, { contextId: userId }] }
      : { contextId },
    include: {
      pattern: {
        select: { id: true, title: true, price: true },
      },
    },
    orderBy: { addedAt: "asc" },
  });
  return formatCart(items);
}

/**
 * GET /api/cart
 * Получение текущей корзины пользователя
 */
router.get("/", async (req, res, next) => {
  try {
    const contextId = getContextId(req);
    if (!contextId) {
      return res.json({ itemsCount: 0, items: [] });
    }

    const cart = await getUserCart(contextId, req.user?.id);
    return res.json(cart);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/cart
 * Добавление выкройки в корзину
 */
router.post("/", async (req, res, next) => {
  try {
    const contextId = getContextId(req);
    if (!contextId) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "Для добавления в корзину требуется авторизация или гостевая сессия",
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

    // Проверяем, существует ли такая выкройка
    const pattern = await prisma.pattern.findUnique({
      where: { id: numId },
    });
    if (!pattern) {
      return res.status(404).json({
        error: "NotFound",
        message: `Выкройка #${numId} не найдена`,
      });
    }

    // Проверяем, не куплена ли уже
    if (req.user?.id) {
      const alreadyPurchased = await prisma.orderItem.findFirst({
        where: {
          patternId: numId,
          order: {
            userId: req.user.id,
            status: "paid",
          },
        },
      });
      if (alreadyPurchased) {
        return res.status(409).json({
          error: "AlreadyPurchased",
          message: "Вы уже приобрели эту выкройку ранее",
        });
      }
    }

    // Upsert в корзину
    await prisma.cartItem.upsert({
      where: {
        contextId_patternId: {
          contextId,
          patternId: numId,
        },
      },
      update: {
        userId: req.user?.id || null,
      },
      create: {
        contextId,
        userId: req.user?.id || null,
        patternId: numId,
      },
    });

    const cart = await getUserCart(contextId, req.user?.id);
    return res.status(201).json({
      message: "Выкройка добавлена в корзину",
      cart,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/cart/:patternId
 * Удаление выкройки из корзины
 */
router.delete("/:patternId", async (req, res, next) => {
  try {
    const contextId = getContextId(req);
    if (!contextId) {
      return res.json({ itemsCount: 0, items: [] });
    }

    const patternId = Number(req.params.patternId);
    if (isNaN(patternId) || patternId <= 0) {
      return res.status(400).json({ error: "Некорректный ID" });
    }

    await prisma.cartItem.deleteMany({
      where: {
        patternId,
        OR: [{ contextId }, { userId: req.user?.id }],
      },
    });

    const cart = await getUserCart(contextId, req.user?.id);
    return res.json({
      message: "Выкройка удалена из корзины",
      cart,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/cart
 * Очистка корзины
 */
router.delete("/", async (req, res, next) => {
  try {
    const contextId = getContextId(req);
    if (!contextId) {
      return res.json({ itemsCount: 0, items: [] });
    }

    await prisma.cartItem.deleteMany({
      where: {
        OR: [{ contextId }, { userId: req.user?.id }],
      },
    });

    return res.json({
      message: "Корзина очищена",
      itemsCount: 0,
      items: [],
    });
  } catch (err) {
    next(err);
  }
});

export default router;
