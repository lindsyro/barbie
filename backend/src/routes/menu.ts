import { Router } from "express";
import prisma from "../db.js";
import type { MenuItem } from "@shared/types/menu.js";

const router = Router();

/**
 * GET /api/menu
 * Возвращает готовое дерево меню для шапки сайта (включая вложенные категории кукол для каталога)
 * Query: ?all=true — возвращает плоские записи меню для админ-панели
 */
router.get("/", async (req, res, next) => {
  try {
    const showAll = req.query.all === "true";

    const items = await prisma.menuItem.findMany({
      where: showAll ? {} : { isVisible: true },
      orderBy: { displayOrder: "asc" },
    });

    if (showAll) {
      return res.json({
        total: items.length,
        items,
      });
    }

    // Загружаем категории и кукол для мега-меню (только тех, у кого есть выкройки)
    const categories = await prisma.dollCategory.findMany({
      where: {
        dolls: {
          some: {
            patterns: { some: {} },
          },
        },
      },
      include: {
        dolls: {
          where: {
            patterns: { some: {} },
          },
          orderBy: { id: "asc" },
        },
      },
      orderBy: { displayOrder: "asc" },
    });

    const allPatternsItem: MenuItem = {
      id: "all-patterns",
      label: "Все выкройки каталога",
      href: "#catalog",
    };

    const categoryItems: MenuItem[] = categories.map((cat) => {
      const dolls = cat.dolls || [];
      const allInCatItem: MenuItem = {
        id: `${cat.slug}-all`,
        label: "Все выкройки раздела",
        href: `#${cat.slug}`,
      };

      const dollItems: MenuItem[] = dolls.map((doll) => ({
        id: `doll-${doll.id}`,
        label: doll.nameRu || doll.nameEn,
        href: `#${cat.slug}?doll=${doll.id}`,
        description:
          doll.nameEn && doll.nameEn !== doll.nameRu ? doll.nameEn : undefined,
      }));

      return {
        id: cat.slug || `category-${cat.id}`,
        label: cat.name,
        href: `#${cat.slug}`,
        children: [allInCatItem, ...dollItems],
      };
    });

    const catalogChildren = [allPatternsItem, ...categoryItems];

    const menuTree: MenuItem[] = items.map((item) => {
      const menuItem: MenuItem = {
        id: String(item.id),
        label: item.title,
        href: item.url,
        target: item.target,
        isDynamic: item.isDynamic,
      };

      if (item.isDynamic || item.url === "#catalog") {
        menuItem.children = catalogChildren;
      }

      return menuItem;
    });

    return res.json(menuTree);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/menu
 * Создание нового пункта меню (для админ-панели)
 */
router.post("/", async (req, res, next) => {
  try {
    const { title, url, displayOrder, target, isVisible, isDynamic } = req.body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ error: "Поле title обязательно" });
    }
    if (!url || typeof url !== "string" || !url.trim()) {
      return res.status(400).json({ error: "Поле url обязательно" });
    }

    let itemOrder = Number(displayOrder);
    if (isNaN(itemOrder)) {
      const lastItem = await prisma.menuItem.findFirst({
        orderBy: { displayOrder: "desc" },
      });
      itemOrder = (lastItem?.displayOrder ?? 0) + 1;
    }

    const item = await prisma.menuItem.create({
      data: {
        title: title.trim(),
        url: url.trim(),
        displayOrder: itemOrder,
        target: target || "_self",
        isVisible: isVisible !== undefined ? Boolean(isVisible) : true,
        isDynamic: Boolean(isDynamic),
      },
    });

    return res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/menu/reorder
 * Изменение порядка пунктов меню
 * Body: { items: [{ id: 1, displayOrder: 1 }, { id: 2, displayOrder: 2 }] }
 */
router.put("/reorder", async (req, res, next) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items)) {
      return res.status(400).json({ error: "Поле items должно быть массивом { id, displayOrder }" });
    }

    const updates = items.map((item: { id: number; displayOrder: number }) =>
      prisma.menuItem.update({
        where: { id: Number(item.id) },
        data: { displayOrder: Number(item.displayOrder) },
      })
    );

    await prisma.$transaction(updates);

    const updated = await prisma.menuItem.findMany({
      orderBy: { displayOrder: "asc" },
    });

    return res.json({ success: true, items: updated });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/menu/:id
 * Редактирование пункта меню
 */
router.put("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Некорректный id" });
    }

    const { title, url, displayOrder, target, isVisible, isDynamic } = req.body;
    const data: Record<string, unknown> = {};

    if (title !== undefined) data.title = String(title).trim();
    if (url !== undefined) data.url = String(url).trim();
    if (displayOrder !== undefined) {
      data.displayOrder = Number(displayOrder);
    }
    if (target !== undefined) data.target = target;
    if (isVisible !== undefined) data.isVisible = Boolean(isVisible);
    if (isDynamic !== undefined) data.isDynamic = Boolean(isDynamic);

    const item = await prisma.menuItem.update({
      where: { id },
      data,
    });

    return res.json(item);
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/menu/:id
 * Удаление пункта меню
 */
router.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Некорректный id" });
    }

    await prisma.menuItem.delete({
      where: { id },
    });

    return res.json({ success: true, id });
  } catch (err) {
    next(err);
  }
});

export default router;
