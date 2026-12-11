import { Router } from "express";
import crypto from "node:crypto";
import prisma from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

interface PurchasedItemDTO {
  id: number;
  patternId: number;
  title: string;
  doll: string;
  price: number;
  format: string;
  downloadUrl: string;
  orderId: string;
  purchasedAt: Date;
  dolls: unknown[];
}

// Справочник промокодов (сверьте коды и проценты с useCartPromo на фронтенде)
const PROMO_CODES: Record<
  string,
  { discountPercent: number; minSubtotal?: number }
> = {
  BARBIE10: { discountPercent: 10 },
  SEW15: { discountPercent: 15, minSubtotal: 1000 },
  VIP20: { discountPercent: 20 },
};

function calculateOrderTotals(
  items: Array<{ price: number }>,
  rawPromoCode?: unknown,
) {
  const subtotal = items.reduce((sum, item) => sum + item.price, 0);

  const normalizedCode =
    typeof rawPromoCode === "string" ? rawPromoCode.trim().toUpperCase() : "";

  if (!normalizedCode) {
    return {
      promoCode: null as string | null,
      discountPercent: 0,
      discountAmount: 0,
      subtotal,
      totalAmount: subtotal,
    };
  }

  const promo = PROMO_CODES[normalizedCode];
  if (!promo) {
    return {
      error: "InvalidPromoCode",
      message: `Промокод «${normalizedCode}» недействителен`,
    } as const;
  }

  if (promo.minSubtotal && subtotal < promo.minSubtotal) {
    return {
      error: "PromoMinSubtotal",
      message: `Промокод «${normalizedCode}» действует при заказе от ${promo.minSubtotal} ₽`,
    } as const;
  }

  const discountAmount = Math.round((subtotal * promo.discountPercent) / 100);
  const totalAmount = Math.max(0, subtotal - discountAmount);

  return {
    promoCode: normalizedCode,
    discountPercent: promo.discountPercent,
    discountAmount,
    subtotal,
    totalAmount,
  };
}

/**
 * POST /api/orders
 * Создание заказа (статус pending — готов к оплате)
 */
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const {
      items: customItems,
      paymentMethod = "card",
      promoCode,
    } = req.body || {};

    let patternIdsToOrder: number[] = [];

    if (Array.isArray(customItems) && customItems.length > 0) {
      patternIdsToOrder = customItems
        .map((it: { patternId?: number; id?: number }) =>
          Number(it.patternId || it.id),
        )
        .filter((id: number) => !isNaN(id) && id > 0);
    } else {
      const userCartItems = await prisma.cartItem.findMany({
        where: { OR: [{ contextId: userId }, { userId }] },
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

    // Проверяем только ОПЛАЧЕННЫЕ заказы
    const alreadyPurchased = await prisma.orderItem.findFirst({
      where: {
        patternId: { in: uniquePatternIds },
        order: { userId, status: "paid" },
      },
      select: { patternId: true, title: true },
    });

    if (alreadyPurchased) {
      return res.status(409).json({
        error: "AlreadyPurchased",
        message: `Выкройка «${alreadyPurchased.title}» уже куплена и доступна в кабинете.`,
      });
    }

    const patterns = await prisma.pattern.findMany({
      where: { id: { in: uniquePatternIds } },
      include: {
        dolls: { include: { category: true }, orderBy: { id: "asc" } },
      },
    });

    if (patterns.length === 0) {
      return res.status(404).json({
        error: "NotFound",
        message: "Выбранные выкройки не найдены в базе данных",
      });
    }

    const orderItemsData = patterns.map((p) => {
      const dollNames =
        p.dolls.map((d) => d.nameRu || d.nameEn).join(" / ") || "Барби";

      return {
        patternId: p.id,
        title: p.title,
        dollName: dollNames,
        price: p.price,
      };
    });

    const pricing = calculateOrderTotals(orderItemsData, promoCode);

    if ("error" in pricing) {
      return res.status(400).json({
        error: pricing.error,
        message: pricing.message,
      });
    }

    const orderId = `ORD-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;

    const order = await prisma.order.create({
      data: {
        id: orderId,
        userId,
        userEmail: req.user!.email,
        userName: req.user!.name,
        status: "pending", // Пока не оплачен
        paymentMethod,
        totalAmount: pricing.totalAmount,
        currency: "RUB",
        // Если добавите колонки в схему Prisma — раскомментируйте:
        // promoCode: pricing.promoCode,
        // discountAmount: pricing.discountAmount,
        items: { create: orderItemsData },
      },
      include: { items: true },
    });

    return res.status(201).json({
      message: `Заказ #${order.id} создан и ожидает оплаты`,
      order,
      pricing,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/orders
 * История всех заказов текущего пользователя
 */
router.get("/", requireAuth, async (req, res, next) => {
  try {
    const userId = req.user!.id;

    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        items: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return res.json({
      total: orders.length,
      orders,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/orders/:id/mock-pay
 * Временная эмуляция успешной оплаты (пока не подключена Robokassa)
 */
router.post("/:id/mock-pay", requireAuth, async (req, res, next) => {
  try {
    if (process.env.NODE_ENV === "production") {
      return res
        .status(403)
        .json({ error: "Forbidden", message: "Недоступно в продакшене" });
    }

    const userId = req.user!.id;
    const orderId = String(req.params.id);

    const existingOrder = await prisma.order.findFirst({
      where: { id: orderId, userId },
      include: { items: true },
    });

    if (!existingOrder) {
      return res
        .status(404)
        .json({ error: "NotFound", message: "Заказ не найден" });
    }

    if (existingOrder.status === "paid") {
      return res.json({ message: "Заказ уже оплачен", order: existingOrder });
    }

    const patternIds = existingOrder.items.map((it) => it.patternId);

    const updatedOrder = await prisma.$transaction(async (tx) => {
      const paidOrder = await tx.order.update({
        where: { id: orderId },
        data: { status: "paid" },
        include: { items: true },
      });

      await tx.cartItem.deleteMany({
        where: {
          OR: [{ contextId: userId }, { userId }],
          patternId: { in: patternIds },
        },
      });

      return paidOrder;
    });

    return res.json({
      message: `Оплата заказа #${updatedOrder.id} подтверждена!`,
      order: updatedOrder,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/orders/purchased
 * Библиотека купленных выкроек (только из заказов со статусом paid)
 */
router.get("/purchased", requireAuth, async (req, res, next) => {
  try {
    const userId = req.user!.id;

    const orders = await prisma.order.findMany({
      where: { userId, status: "paid" },
      include: {
        items: {
          include: {
            pattern: {
              include: {
                dolls: { include: { category: true }, orderBy: { id: "asc" } },
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const purchasedMap = new Map<number, PurchasedItemDTO>();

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

    const items = Array.from(purchasedMap.values());

    return res.json({
      total: items.length,
      ordersCount: orders.length,
      items,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
