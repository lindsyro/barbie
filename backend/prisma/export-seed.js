import { PrismaClient } from "@prisma/client";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const prisma = new PrismaClient();

/** Старые хеш-адреса ("#catalog") превращаем в пути ("/catalog") */
const toPath = (url) => (url.startsWith("#") ? `/${url.slice(1)}` : url);

const json = (value) => JSON.stringify(value, null, 2);

async function exportSeed() {
  console.log("📦 Экспорт текущих данных из базы в prisma/seed.js...");

  const categories = await prisma.dollCategory.findMany({
    orderBy: { id: "asc" },
  });
  const dolls = await prisma.doll.findMany({ orderBy: { id: "asc" } });

  // Защита: не перезаписываем seed.js данными из пустой базы
  if (categories.length === 0 && dolls.length === 0) {
    throw new Error(
      "База пуста (нет категорий и кукол). Экспорт остановлен, чтобы не затереть seed.js.",
    );
  }

  const patterns = await prisma.pattern.findMany({
    include: { dolls: { select: { id: true } } },
    orderBy: { id: "asc" },
  });
  const patternFiles = await prisma.patternFile.findMany({
    orderBy: { id: "asc" },
  });
  const reviews = await prisma.review.findMany({ orderBy: { id: "asc" } });
  const subscribers = await prisma.subscriber.findMany({
    orderBy: { id: "asc" },
  });
  const menuItems = await prisma.menuItem.findMany({
    orderBy: { displayOrder: "asc" },
  });
  const users = await prisma.user.findMany({
    select: { id: true },
  });

  // Корзина и избранное демо-пользователя (только для существующих выкроек)
  const existingPatternIds = new Set(patterns.map((p) => p.id));
  const existingUserIds = new Set(users.map((u) => u.id));

  const demoUser = await prisma.user.findUnique({
    where: { email: "demo@goose.ru" },
    include: { cartItems: true, wishlist: true },
  });
  const fallbackUserId = demoUser?.id ?? users[0]?.id ?? null;

  const cartPatternIds = (demoUser?.cartItems ?? [])
    .map((c) => c.patternId)
    .filter((id) => existingPatternIds.has(id));
  const wishlistPatternIds = (demoUser?.wishlist ?? [])
    .map((w) => w.patternId)
    .filter((id) => existingPatternIds.has(id));

  const categoriesData = categories.map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    displayOrder: c.displayOrder,
  }));

  const dollsData = dolls.map((d) => ({
    id: d.id,
    fileName: d.fileName,
    nameEn: d.nameEn,
    nameRu: d.nameRu,
    height: d.height,
    measurementsFileName: d.measurementsFileName ?? null,
    categoryId: d.categoryId,
  }));

  const patternsData = patterns.map((p) => ({
    id: p.id,
    title: p.title,
    price: p.price,
    isPublished: p.isPublished,
    dollIds: p.dolls.map((d) => d.id),
  }));

  const patternFilesData = patternFiles.map((f) => ({
    patternId: f.patternId,
    format: f.format,
    label: f.label,
    storageKey: f.storageKey,
    sizeBytes: f.sizeBytes,
  }));

  // В модели Review поля patternId и userId обязательны (Int и String)
  const reviewsData = reviews
    .filter((r) => existingPatternIds.has(r.patternId))
    .map((r) => {
      const resolvedUserId = existingUserIds.has(r.userId)
        ? r.userId
        : fallbackUserId;

      return {
        author: r.author,
        rating: r.rating,
        text: r.text,
        isPublished: r.isPublished,
        patternId: r.patternId,
        userId: resolvedUserId ?? "__DEMO_USER_ID__",
      };
    });

  const subscribersData = subscribers.map((s) => ({
    email: s.email,
    promoCode: s.promoCode,
  }));

  const defaultMenuItems = [
    {
      id: 1,
      title: "Каталог выкроек",
      url: "/catalog",
      displayOrder: 1,
      target: "_self",
      isVisible: true,
      isDynamic: true,
    },
    {
      id: 2,
      title: "Видеоуроки",
      url: "/tutorials",
      displayOrder: 2,
      target: "_self",
      isVisible: true,
      isDynamic: false,
    },
    {
      id: 3,
      title: "Курсы",
      url: "/courses",
      displayOrder: 3,
      target: "_self",
      isVisible: true,
      isDynamic: false,
    },
    {
      id: 4,
      title: "Бесплатно",
      url: "/free",
      displayOrder: 4,
      target: "_self",
      isVisible: true,
      isDynamic: false,
    },
    {
      id: 5,
      title: "Полезное",
      url: "/useful",
      displayOrder: 5,
      target: "_self",
      isVisible: true,
      isDynamic: false,
    },
    {
      id: 6,
      title: "О нас",
      url: "/about",
      displayOrder: 6,
      target: "_self",
      isVisible: true,
      isDynamic: false,
    },
  ];

  const menuItemsData =
    menuItems.length > 0
      ? menuItems.map((m) => ({
          id: m.id,
          title: m.title,
          url: toPath(m.url),
          displayOrder: m.displayOrder,
          target: m.target,
          isVisible: m.isVisible,
          isDynamic: m.isDynamic,
        }))
      : defaultMenuItems;

  const content = `import { PrismaClient } from "@prisma/client";
import crypto from "node:crypto";

const prisma = new PrismaClient();

const sha256 = (value) => crypto.createHash("sha256").update(value).digest("hex");

const DEMO_TOKEN = "demo-token-12345";
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const DOLL_CATEGORIES = ${json(categoriesData)};

const DOLLS_DATA = ${json(dollsData)};

const PATTERNS_DATA = ${json(patternsData)};

const PATTERN_FILES_DATA = ${json(patternFilesData)};

const REVIEWS_DATA = ${json(reviewsData)};

const SUBSCRIBERS_DATA = ${json(subscribersData)};

const MENU_ITEMS_DATA = ${json(menuItemsData)};

const DEMO_CART_PATTERN_IDS = ${JSON.stringify(cartPatternIds)};
const DEMO_WISHLIST_PATTERN_IDS = ${JSON.stringify(wishlistPatternIds)};

async function main() {
  console.log("🌱 Наполнение базы данных goose начальными данными...");

  // 1. Категории кукол
  for (const cat of DOLL_CATEGORIES) {
    await prisma.dollCategory.upsert({
      where: { id: cat.id },
      update: { slug: cat.slug, name: cat.name, displayOrder: cat.displayOrder },
      create: cat,
    });
  }
  console.log("✓ Категории кукол: " + DOLL_CATEGORIES.length);

  // 2. Куклы
  for (const doll of DOLLS_DATA) {
    await prisma.doll.upsert({
      where: { id: doll.id },
      update: doll,
      create: doll,
    });
  }
  console.log("✓ Куклы: " + DOLLS_DATA.length);

  // 3. Выкройки и связи с куклами
  for (const { dollIds, ...pattern } of PATTERNS_DATA) {
    await prisma.pattern.upsert({
      where: { id: pattern.id },
      update: { ...pattern, dolls: { set: dollIds.map((id) => ({ id })) } },
      create: { ...pattern, dolls: { connect: dollIds.map((id) => ({ id })) } },
    });
  }
  console.log("✓ Выкройки: " + PATTERNS_DATA.length);

  // 4. Файлы выкроек
  for (const file of PATTERN_FILES_DATA) {
    await prisma.patternFile.upsert({
      where: {
        patternId_format: { patternId: file.patternId, format: file.format },
      },
      update: file,
      create: file,
    });
  }
  console.log("✓ Файлы выкроек: " + PATTERN_FILES_DATA.length);

  // 5. Демо-пользователь
  const demoSalt = crypto.randomBytes(16).toString("hex");
  const demoPasswordHash = crypto.scryptSync("password123", demoSalt, 64).toString("hex");

  const demoUser = await prisma.user.upsert({
    where: { email: "demo@goose.ru" },
    update: {},
    create: {
      email: "demo@goose.ru",
      name: "Ирина",
      passwordHash: demoPasswordHash,
      salt: demoSalt,
    },
  });

  // Демо-сессия: в базе хранится хеш токена, клиент использует сам токен
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await prisma.session.upsert({
    where: { tokenHash: sha256(DEMO_TOKEN) },
    update: { expiresAt },
    create: { tokenHash: sha256(DEMO_TOKEN), userId: demoUser.id, expiresAt },
  });

  // 6. Корзина и избранное демо-пользователя (после выкроек: нужны внешние ключи)
  await prisma.cartItem.deleteMany({ where: { contextId: demoUser.id } });
  await prisma.cartItem.createMany({
    data: DEMO_CART_PATTERN_IDS.map((patternId) => ({
      contextId: demoUser.id,
      userId: demoUser.id,
      patternId,
    })),
  });

  await prisma.wishlistItem.deleteMany({ where: { contextId: demoUser.id } });
  await prisma.wishlistItem.createMany({
    data: DEMO_WISHLIST_PATTERN_IDS.map((patternId) => ({
      contextId: demoUser.id,
      userId: demoUser.id,
      patternId,
    })),
  });
  console.log("✓ Демо-пользователь (demo@goose.ru / password123) создан");

  // 7. Отзывы
  if ((await prisma.review.count()) === 0 && REVIEWS_DATA.length > 0) {
    const normalizedReviews = REVIEWS_DATA.map((r) => ({
      ...r,
      userId: r.userId === "__DEMO_USER_ID__" ? demoUser.id : r.userId,
    }));
    await prisma.review.createMany({ data: normalizedReviews });
    console.log("✓ Отзывы: " + normalizedReviews.length);
  }

  // 8. Подписчики
  for (const sub of SUBSCRIBERS_DATA) {
    await prisma.subscriber.upsert({
      where: { email: sub.email },
      update: {},
      create: sub,
    });
  }

  // 9. Пункты меню
  for (const item of MENU_ITEMS_DATA) {
    await prisma.menuItem.upsert({
      where: { id: item.id },
      update: item,
      create: item,
    });
  }
  console.log("✓ Пункты меню: " + MENU_ITEMS_DATA.length);

  console.log("🎉 База данных goose успешно наполнена!");
}

main()
  .catch((e) => {
    console.error("Ошибка сидирования базы:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
`;

  const seedPath = path.join(__dirname, "seed.js");
  await fs.writeFile(seedPath, content, "utf-8");
  console.log("✅ prisma/seed.js обновлён данными из текущей базы:");
  console.log(`   - Категорий: ${categories.length}`);
  console.log(`   - Кукол: ${dolls.length}`);
  console.log(`   - Выкроек: ${patterns.length}`);
  console.log(`   - Файлов выкроек: ${patternFiles.length}`);
  console.log(`   - Отзывов: ${reviewsData.length}`);
  console.log(`   - Пунктов меню: ${menuItemsData.length}`);
}

exportSeed()
  .catch((err) => {
    console.error("❌ Ошибка при экспорте сидов:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
