import { Router } from "express";
import prisma from "../db.js";
import { getContextId } from "../middleware/auth.js";

const router = Router();

function formatCart(cartItems) {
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

async function getUserCart(contextId, userId) {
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
 * Получение текущей корзины пользователя из базы данных SQLite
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

    if (!numId || isNaN(numId) || numId <= 0) {
      return res.status(400).json({
        error: "BadRequest",
        message: "Некорректный ID выкройки",
      });
    }

    // Проверяем, существует ли выкройка в каталоге
    const pattern = await prisma.pattern.findUnique({
      where: { id: numId },
      select: { id: true, title: true, price: true },
    });

    if (!pattern) {
      return res.status(404).json({
        error: "NotFound",
        message: "Выкройка не найдена в каталоге",
      });
    }

    // Проверяем, не была ли эта выкройка уже куплена пользователем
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
          alreadyPurchased: true,
          error: "AlreadyPurchased",
          message: `Вы уже приобрели выкройку «${pattern.title}». Она доступна в личном кабинете.`,
        });
      }
    }

    const existing = await prisma.cartItem.findUnique({
      where: {
        contextId_patternId: {
          contextId,
          patternId: numId,
        },
      },
    });

    if (existing) {
      const cart = await getUserCart(contextId, req.user?.id);
      return res.status(200).json({
        alreadyInCart: true,
        message: `Выкройка «${pattern.title}» уже есть в вашей корзине`,
        cart,
      });
    }

    await prisma.cartItem.create({
      data: {
        contextId,
        userId: req.user?.id || null,
        patternId: numId,
      },
    });

    const cart = await getUserCart(contextId, req.user?.id);

    return res.status(201).json({
      alreadyInCart: false,
      message: `Выкройка «${pattern.title}» добавлена в корзину`,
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
      return res.status(401).json({
        error: "Unauthorized",
        message: "Требуется авторизация",
      });
    }

    const numId = Number(req.params.patternId);
    if (!numId || isNaN(numId) || numId <= 0) {
      return res.status(400).json({
        error: "BadRequest",
        message: "Некорректный ID выкройки",
      });
    }

    await prisma.cartItem.deleteMany({
      where: {
        patternId: numId,
        OR: [
          { contextId },
          ...(req.user?.id ? [{ userId: req.user.id }, { contextId: req.user.id }] : []),
        ],
      },
    });

    const cart = await getUserCart(contextId, req.user?.id);

    return res.json({
      message: "Товар удален из корзины",
      cart,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/cart
 * Полная очистка корзины
 */
router.delete("/", async (req, res, next) => {
  try {
    const contextId = getContextId(req);
    if (contextId) {
      await prisma.cartItem.deleteMany({
        where: {
          OR: [
            { contextId },
            ...(req.user?.id ? [{ userId: req.user.id }, { contextId: req.user.id }] : []),
          ],
        },
      });
    }

    return res.json({
      message: "Корзина очищена",
      cart: { itemsCount: 0, items: [] },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
