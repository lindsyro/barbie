import prisma from "../db.js";

/**
 * Переносит гостевые избранное и корзину на пользователя при входе/регистрации.
 * Гость хранится с contextId = "guest-<x-guest-id>", пользователь — с contextId = user.id.
 */
export async function mergeGuestData(userId: string, guestHeader: unknown) {
  if (typeof guestHeader !== "string" || !guestHeader.trim()) return;
  const guestContext = `guest-${guestHeader.trim()}`;

  await prisma.$transaction(async (tx) => {
    // Избранное
    const wishes = await tx.wishlistItem.findMany({
      where: { contextId: guestContext },
      select: { patternId: true },
    });
    for (const { patternId } of wishes) {
      await tx.wishlistItem.upsert({
        where: { contextId_patternId: { contextId: userId, patternId } },
        create: { contextId: userId, userId, patternId },
        update: {},
      });
    }
    await tx.wishlistItem.deleteMany({ where: { contextId: guestContext } });

    // Корзина (уже купленные выкройки не переносим)
    const purchased = new Set(
      (
        await tx.orderItem.findMany({
          where: { order: { userId, status: "paid" } },
          select: { patternId: true },
        })
      ).map((i) => i.patternId),
    );
    const cart = await tx.cartItem.findMany({
      where: { contextId: guestContext },
      select: { patternId: true },
    });
    for (const { patternId } of cart) {
      if (purchased.has(patternId)) continue;
      await tx.cartItem.upsert({
        where: { contextId_patternId: { contextId: userId, patternId } },
        create: { contextId: userId, userId, patternId },
        update: {},
      });
    }
    await tx.cartItem.deleteMany({ where: { contextId: guestContext } });
  });
}
