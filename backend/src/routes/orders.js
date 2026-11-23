import { Router } from "express";
import crypto from "node:crypto";
import prisma from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

/**
 * POST /api/orders
 * Оформление заказа цифровых выкроек в базе данных SQLite
 */
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { items: customItems, paymentMethod = "card" } = req.body || {};

    let patternIdsToOrder = [];

    if (Array.isArray(customItems) && customItems.length > 0) {
      patternIdsToOrder = customItems
        .map((it) => Number(it.patternId || it.id))
        .filter((id) => !isNaN(id) && id > 0);
    } else {
      const userCartItems = await prisma.cartItem.findMany({
        where: {
          OR: [{ contextId: userId }, { userId }],
        },
      });
      patternIdsToOrder = userCartItems.map((it) => it.patternId);
    }

    // Дедупликация: каждая цифровая выкройка оформляется в 1 экземпляре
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

    // Загружаем актуальные данные о выкройках из базы данных (источник правды по ценам и куклам)
    const patterns = await prisma.pattern.findMany({
      where: { id: { in: uniquePatternIds } },
      include: {
        dolls: {
          orderBy: { id: "asc" },
        },
      },
    });

    if (patterns.length === 0) {
      return res.status(404).json({
        error: "PatternsNotFound",
        message: "Выбранные выкройки не найдены в каталоге",
      });
    }

    const orderItemsData = patterns.map((p) => {
      const dollName = p.dolls?.length
        ? p.dolls.map((d) => d.nameRu || d.nameEn).join(" / ")
        : "Кукла";

      return {
        patternId: p.id,
        title: p.title,
        doll: dollName,
        price: p.price,
        format: "PDF (А4 + инструкции)",
        downloadUrl: `/downloads/patterns/${p.id}-pattern.pdf`,
      };
    });

    const orderId = `ORD-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
    const totalAmount = orderItemsData.reduce((sum, p) => sum + p.price, 0);

    // Создаем заказ и очищаем корзину в транзакции
    const order = await prisma.$transaction(async (tx) => {
      const createdOrder = await tx.order.create({
        data: {
          id: orderId,
          userId,
          userEmail: req.user.email,
          userName: req.user.name,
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

      await tx.cartItem.deleteMany({
        where: {
          OR: [{ contextId: userId }, { userId }],
        },
      });

      return createdOrder;
    });

    return res.status(201).json({
      message: "Заказ успешно оформлен! Ссылки на скачивание PDF отправлены на email.",
      order,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/orders/purchased
 * Список всех купленных выкроек текущего пользователя со ссылками на скачивание
 */
router.get("/purchased", requireAuth, async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.id, status: "paid" },
      include: {
        items: {
          include: {
            pattern: {
              include: {
                dolls: {
                  include: {
                    category: true,
                  },
                  orderBy: { id: "asc" },
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const purchasedMap = new Map();
    for (const order of orders) {
      for (const item of order.items) {
        if (!purchasedMap.has(item.patternId)) {
          purchasedMap.set(item.patternId, {
            id: item.id,
            patternId: item.patternId,
            orderId: order.id,
            purchasedAt: order.createdAt,
            downloadUrl: item.downloadUrl,
            format: item.format,
            pricePaid: item.price,
            pattern: item.pattern || {
              id: item.patternId,
              title: item.title,
              price: item.price,
              dolls: [],
            },
          });
        }
      }
    }

    const items = Array.from(purchasedMap.values());
    return res.json({
      total: items.length,
      items,
      ordersCount: orders.length,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/orders
 * Список заказов текущего пользователя
 */
router.get("/", requireAuth, async (req, res, next) => {
  try {
    const userOrders = await prisma.order.findMany({
      where: { userId: req.user.id },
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
 * Получение информации о конкретном заказе текущего пользователя
 */
router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const order = await prisma.order.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id,
      },
      include: {
        items: true,
      },
    });

    if (!order) {
      return res.status(404).json({
        error: "NotFound",
        message: "Заказ не найден",
      });
    }

    return res.json(order);
  } catch (err) {
    next(err);
  }
});

export default router;
