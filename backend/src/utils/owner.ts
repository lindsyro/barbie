// backend/src/utils/owner.ts

/**
 * Условие «записи принадлежат этому владельцу».
 * Для гостя фильтруем только по contextId. Нельзя писать
 * OR: [{ contextId }, { userId: undefined }]: Prisma отбросит undefined,
 * и условие совпадёт со ВСЕМИ записями.
 */
export function ownerWhere(contextId: string, userId?: string) {
  return userId ? { OR: [{ contextId }, { userId }] } : { contextId };
}
