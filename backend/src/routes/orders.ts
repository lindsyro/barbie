import { Router } from "express";
import crypto from "node:crypto";
import prisma from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

/**
 * POST /api/orders
 * Оформление заказа цифровых выкроек в базе данных
 */
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const { items: customItems, paymentMethod = "card" } = req.body || {};

    let patternIdsToOrder: number[] = [];

    if (Array.isArray(customItems) && customItems.length > 0) {
      patternIdsToOrder = customItems
        .map((it: { patternId?: number; id?: number }) => Number(it.patternId || it.id))
        .filter((id: number) => !isNaN(id) && id > 0);
    } else {
      const userCartItems = await prisma.cartItem.findMany({
        where: {
          OR: [{ contextId: userId }, { userId }],
        },
      });
      patternIdsToOrder = userCartItems.map((it) => it.patternId);
    }

    const uniquePatternIds = Array.from(new Set(patternIdsToOrder));

    if (uniquePatternIds.length === 0) {
      return res.status(400).json({
        error: "EmptyOrder",
        message: "Корзина пуста. Добавьте выкройки перед оформлением заказа.",
      });
    }

    // Проверяем, не была ли какая-то из выкроек уже куплена этим пользователем
    const alreadyPurchased = await prisma.orderItem.findFirst({
      where: {
        patternId: { in: uniquePatternIds },
        order: {
          userId,
          status: "paid",
        },
      },
      select: {
        patternId: true,
        title: true,
      },
    });

    if (alreadyPurchased) {
      return res.status(409).json({
        error: "AlreadyPurchased",
        message: `Выкройка «${alreadyPurchased.title}» уже была куплена ранее и доступна в личном кабинете.`,
      });
    }

    // Загружаем выкройки из БД
    const patterns = await prisma.pattern.findMany({
      where: {
        id: { in: uniquePatternIds },
      },
      include: {
        dolls: {
          include: { category: true },
          orderBy: { id: "asc" },
        },
      },
    });

    if (patterns.length === 0) {
      return res.status(404).json({
        error: "NotFound",
        message: "Выбранные выкройки не найдены в базе данных",
      });
    }

    const orderItemsData = patterns.map((p) => {
      const dollNames = p.dolls.map((d) => d.nameRu || d.nameEn).join(" / ") || "Барби";
      const format = p.title.toLowerCase().includes("видео")
        ? "PDF + Видео (A4 / Letter)"
        : "PDF (A4 / Letter)";
      const downloadUrl = `/downloads/pattern-${p.id}-instructions.pdf`;

      return {
        patternId: p.id,
        title: p.title,
        doll: dollNames,
        price: p.price,
        format,
        downloadUrl,
      };
    });

    const orderId = `ORD-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
    const totalAmount = orderItemsData.reduce((sum, p) => sum + p.price, 0);

    const order = await prisma.$transaction(async (tx) => {
      const createdOrder = await tx.order.create({
        data: {
          id: orderId,
          userId,
          userEmail: req.user!.email,
          userName: req.user!.name,
          status: "paid",
          paymentMethod,
          totalAmount,
          currency: "RUB",
          items: {
            create: orderItemsData,
          },
        },
        include: {
          items: true,
        },
      });

      // Очищаем корзину после успешной оплаты
      await tx.cartItem.deleteMany({
        where: {
          OR: [{ contextId: userId }, { userId }],
          patternId: { in: uniquePatternIds },
        },
      });

      return createdOrder;
    });

    return res.status(201).json({
      message: `Заказ #${order.id} успешно оформлен!`,
      order,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/orders/purchased
 * Возвращает список всех когда-либо купленных выкроек текущего пользователя
 */
router.get("/purchased", requireAuth, async (req, res, next) => {
  try {
    const userId = req.user!.id;

    const orders = await prisma.order.findMany({
      where: {
        userId,
        status: "paid",
      },
      include: {
        items: {
          include: {
            pattern: {
              include: {
                dolls: {
                  include: { category: true },
                  orderBy: { id: "asc" },
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const purchasedMap = new Map<number, unknown>();
    for (const order of orders) {
      for (const item of order.items) {
        if (!purchasedMap.has(item.patternId)) {
          purchasedMap.set(item.patternId, {
            id: item.patternId,
            patternId: item.patternId,
            title: item.title,
            doll: item.doll,
            price: item.price,
            format: item.format,
            downloadUrl: item.downloadUrl,
            orderId: order.id,
            purchasedAt: order.createdAt,
            dolls: item.pattern?.dolls || [],
          });
        }
      }
    }

    const purchasedItems = Array.from(purchasedMap.values());

    return res.json({
      total: purchasedItems.length,
      ordersCount: orders.length,
      items: purchasedItems,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/orders
 * История всех заказов пользователя
 */
router.get("/", requireAuth, async (req, res, next) => {
  try {
    const userId = req.user!.id;

    const userOrders = await prisma.order.findMany({
      where: { userId },
      include: {
        items: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return res.json({
      total: userOrders.length,
      orders: userOrders,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/orders/:id
 * Детали конкретного заказа
 */
router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;

    const order = await prisma.order.findFirst({
      where: {
        id: String(id),
        userId,
      },
      include: {
        items: true,
      },
    });

    if (!order) {
      return res.status(404).json({
        error: "NotFound",
        message: `Заказ #${id} не найден`,
      });
    }

    return res.json(order);
  } catch (err) {
    next(err);
  }
});

export default router;
