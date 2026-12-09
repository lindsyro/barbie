import { PrismaClient } from "@prisma/client";
import crypto from "node:crypto";

const prisma = new PrismaClient();

const sha256 = (value) =>
  crypto.createHash("sha256").update(value).digest("hex");

const DEMO_TOKEN = "demo-token-12345";
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const DOLL_CATEGORIES = [
  { id: 1, name: "Для девушек 1/6", slug: "girls-1-6", displayOrder: 1 },
  { id: 2, name: "Для девушек 1/4", slug: "girls-1-4", displayOrder: 2 },
  { id: 3, name: "Для парней", slug: "guys", displayOrder: 3 },
  { id: 4, name: "Для детей", slug: "kids", displayOrder: 4 },
];

const DOLLS_DATA = [
  {
    id: 1,
    fileName: "Кукла в матовом серо-синем купальнике-15.png",
    nameEn: "Barbie MTM Petite",
    nameRu: "Барби петит",
    categoryId: 1,
    height: 29.2,
    measurementsFileName: "barbiePetit.png",
  },
  {
    id: 2,
    fileName: "Кукла в матовом сланцево-синем купальнике-16.png",
    nameEn: "Barbie MTM Standart",
    nameRu: "Барби стандарт",
    categoryId: 1,
    height: 29.5,
    measurementsFileName: "barbieStandart.png",
  },
  {
    id: 3,
    fileName: "Барби Made to Move в синем купальнике.png",
    nameEn: "Barbie MTM Tall",
    nameRu: "Барби высокая",
    categoryId: 1,
    height: 29,
    measurementsFileName: "tall.png",
  },
  {
    id: 4,
    fileName: "Кукла в матовом синем купальнике-8.png",
    nameEn: "Barbie MTM Curvy",
    nameRu: "Барби пышка",
    categoryId: 1,
    height: 29.5,
    measurementsFileName: "barbieCurvy.png",
  },
  {
    id: 5,
    fileName: "Кукла в сланцево-синем купальнике-6.png",
    nameEn: "Barbie 90s",
    nameRu: "Барби 90-х",
    categoryId: 1,
    height: 29,
    measurementsFileName: "barbie90.png",
  },
  {
    id: 6,
    fileName: "Кукла в матово-синем купальнике-3.png",
    nameEn: "Barbie Kelly",
    nameRu: "Барби Келли",
    categoryId: 4,
    height: 31.5,
    measurementsFileName: "barbieKelli.png",
  },
  {
    id: 7,
    fileName: "Каталожная кукла в сланцево-синем купальнике-5.png",
    nameEn: "Integrity Toys Fashion Royalty 6",
    nameRu: "Интегрити ФР6",
    categoryId: 1,
    height: 29,
    measurementsFileName: "fashionRoyalty.png",
  },
  {
    id: 8,
    fileName: "Кукла в закрытом сланцево-синем купальнике-4.png",
    nameEn: "Integrity Toys NU Face",
    nameRu: "Интегрити ню фейс",
    categoryId: 1,
    height: 26.5,
    measurementsFileName: "NuFace.png",
  },
  {
    id: 9,
    fileName: "Кукла в сланцево-синем купальнике-14.png",
    nameEn: "Integrity Industry",
    nameRu: "Интегрити индастри",
    categoryId: 1,
    height: 26.5,
    measurementsFileName: null,
  },
  {
    id: 10,
    fileName: "Кукла в сланцево-синем купальнике-13.png",
    nameEn: "Poppy Parker",
    nameRu: "Поппи Паркер",
    categoryId: 1,
    height: 29,
    measurementsFileName: "poppyParker.png",
  },
  {
    id: 11,
    fileName: "Коллекционная кукла в сланцево-синем купальнике-2.png",
    nameEn: "Integrity Fashion Royalty 16",
    nameRu: "Интегрити ФР16",
    categoryId: 2,
    height: 29.5,
    measurementsFileName: null,
  },
  {
    id: 12,
    fileName: "Кукла в сланцево-синем купальнике-18.png",
    nameEn: "Poppy Parker FR 16",
    nameRu: "Поппи Паркер ФР16",
    categoryId: 2,
    height: 29.3,
    measurementsFileName: null,
  },
  {
    id: 13,
    fileName: "Коллекционная кукла в серо-синем купальнике-1.png",
    nameEn: "Minifi",
    nameRu: "Минифи",
    categoryId: 2,
    height: 30.5,
    measurementsFileName: "minifi.png",
  },
  {
    id: 14,
    fileName: "Кукла в матовом серо-синем купальнике-11.png",
    nameEn: "Mizi Katie Girl",
    nameRu: "Мизи Кети Герл",
    categoryId: 1,
    height: 30,
    measurementsFileName: "miziKatieGirl.png",
  },
  {
    id: 15,
    fileName: "Кукла в матовом серо-синем купальнике-12.png",
    nameEn: "Momoko",
    nameRu: "Момоко",
    categoryId: 1,
    height: 29,
    measurementsFileName: "momoko.png",
  },
  {
    id: 16,
    fileName: "Зелёноволосая кукла с розовыми узорами-8.png",
    nameEn: "Rainbow High",
    nameRu: "Рейнбоу хай",
    categoryId: 1,
    height: 28,
    measurementsFileName: null,
  },
  {
    id: 17,
    fileName: "Кукла в серо-синем купальнике на светлом фоне-9.png",
    nameEn: "Blythe",
    nameRu: "Блайз",
    categoryId: 1,
    height: 29,
    measurementsFileName: null,
  },
  {
    id: 18,
    fileName: "Рыжеволосая кукла в сланцево-синем купальнике-7.png",
    nameEn: "Paola Reina / Berjuan",
    nameRu: "Паола Рейна (Берджуан)",
    categoryId: 4,
    height: 29,
    measurementsFileName: null,
  },
  {
    id: 19,
    fileName: "Игрушечная кукла в синих плавках-1.png",
    nameEn: "Ken MTM Standart",
    nameRu: "Кен стандарт",
    categoryId: 3,
    height: 30.5,
    measurementsFileName: "kenStandart.png",
  },
  {
    id: 20,
    fileName: "Мужская кукла в матово-синих плавках-10.png",
    nameEn: "Ken MTM",
    nameRu: "Кен качок",
    categoryId: 3,
    height: 31.5,
    measurementsFileName: "kenBaff.png",
  },
  {
    id: 21,
    fileName: "Кукла в матовых синих плавках-2.png",
    nameEn: "Integrity FR Homme",
    nameRu: "Интегрити ФР хомм",
    categoryId: 3,
    height: 30.5,
    measurementsFileName: "homme.png",
  },
  {
    id: 22,
    fileName: "Мужская кукла в матовых синих плавках-4.png",
    nameEn: "Integrity Monarch",
    nameRu: "Интегрити монарх",
    categoryId: 3,
    height: 30.5,
    measurementsFileName: "monarch.png",
  },
  {
    id: 23,
    fileName: "Кукла в сланцево-синих плавках-5.png",
    nameEn: "Adonis 2.0",
    nameRu: "Адонис 2.0",
    categoryId: 3,
    height: 30,
    measurementsFileName: "adonis.png",
  },
  {
    id: 24,
    fileName: "Кукла в матовых синих плавках-7.png",
    nameEn: "Necot Doll",
    nameRu: "Некотт долл",
    categoryId: 3,
    height: 30.5,
    measurementsFileName: "nekotDoll.png",
  },
];

const PATTERNS_DATA = [
  {
    id: 1,
    title: "Платье с корсетом",
    price: 690,
    isPublished: true,
    dollIds: [14, 2, 10, 7, 8],
    description:
      "Модель первоначально разработана для Mizi Katie Girl. В процессе примерок выяснилось, что платье также хорошо сидит на нескольких других типах кукольных тел.",
  },
  {
    id: 2,
    title: "Водолазка-боди с вырезом",
    price: 450,
    isPublished: true,
    dollIds: [7, 8],
  },
  { id: 3, title: "Нижнее белье", price: 490, isPublished: true, dollIds: [7] },
  {
    id: 4,
    title: "Летнее платье с запахом и рюшами",
    price: 550,
    isPublished: true,
    dollIds: [2],
  },
  {
    id: 5,
    title: "Юбка в складку",
    price: 390,
    isPublished: true,
    dollIds: [7, 8],
  },
  {
    id: 6,
    title: "Нижнее белье",
    price: 450,
    isPublished: true,
    dollIds: [16],
  },
  {
    id: 7,
    title: "Образ: комбинезон, гольфики, футболка-боди",
    price: 490,
    isPublished: true,
    dollIds: [6],
  },
  { id: 8, title: "Парка", price: 850, isPublished: true, dollIds: [7, 8] },
  { id: 9, title: "Парка", price: 850, isPublished: true, dollIds: [21] },
  { id: 10, title: "Платье № 2", price: 550, isPublished: true, dollIds: [10] },
  {
    id: 11,
    title: "Платье «Сияние»",
    price: 590,
    isPublished: true,
    dollIds: [7],
  },
  {
    id: 12,
    title: "Футболка «Эксклюзив»",
    price: 350,
    isPublished: true,
    dollIds: [14, 2, 10, 7, 8, 9],
  },
  {
    id: 13,
    title: "Блузка «Афелия»",
    price: 490,
    isPublished: true,
    dollIds: [7, 8],
  },
  { id: 14, title: "Брюки клёш", price: 450, isPublished: true, dollIds: [14] },
  { id: 15, title: "Брюки клёш", price: 450, isPublished: true, dollIds: [15] },
  { id: 16, title: "Брюки клёш", price: 450, isPublished: true, dollIds: [4] },
  { id: 17, title: "Брюки", price: 450, isPublished: true, dollIds: [3] },
  {
    id: 18,
    title: "Футболка-боди",
    price: 390,
    isPublished: true,
    dollIds: [15],
  },
  {
    id: 19,
    title: "Боди-бюстье «Афродита»",
    price: 590,
    isPublished: true,
    dollIds: [4],
  },
  {
    id: 20,
    title: "Боди-бюстье «Миранда»",
    price: 590,
    isPublished: true,
    dollIds: [2],
  },
  {
    id: 21,
    title: "Кофточка и брюки клёш",
    price: 790,
    isPublished: true,
    dollIds: [13],
  },
  {
    id: 22,
    title: "Водолазка-боди",
    price: 450,
    isPublished: true,
    dollIds: [19, 20],
    description:
      "Водолазка-боди сочетает облегающий силуэт, высокий воротник и конструкцию боди, позволяя создавать современные образы для кукольного гардероба.",
  },
  {
    id: 23,
    title: "Рубашка",
    price: 490,
    isPublished: true,
    dollIds: [19, 20],
  },
  {
    id: 24,
    title: "Водолазка-боди",
    price: 490,
    isPublished: true,
    dollIds: [23],
    description:
      "Водолазка-боди сочетает облегающий силуэт, высокий воротник и конструкцию боди, позволяя создавать современные образы для кукольного гардероба.",
  },
  {
    id: 25,
    title: "Водолазка-боди",
    price: 450,
    isPublished: true,
    dollIds: [17],
    description:
      "Водолазка-боди сочетает облегающий силуэт, высокий воротник и конструкцию боди, позволяя создавать современные образы для кукольного гардероба.",
  },
  {
    id: 26,
    title: "Жилетка",
    price: 650,
    isPublished: true,
    dollIds: [14, 2, 10, 7, 8, 9],
  },
  {
    id: 27,
    title: "Водолазка-боди",
    price: 450,
    isPublished: true,
    dollIds: [2],
    description:
      "Водолазка-боди сочетает облегающий силуэт, высокий воротник и конструкцию боди, позволяя создавать современные образы для кукольного гардероба.",
  },
  {
    id: 28,
    title: "Водолазка-боди",
    price: 450,
    isPublished: true,
    dollIds: [5],
    description:
      "Водолазка-боди сочетает облегающий силуэт, высокий воротник и конструкцию боди, позволяя создавать современные образы для кукольного гардероба.",
  },
  {
    id: 29,
    title: "Водолазка-боди для хлопковой ткани",
    price: 450,
    isPublished: true,
    dollIds: [2],
  },
  {
    id: 30,
    title: "Водолазка-боди",
    price: 450,
    isPublished: true,
    dollIds: [7, 8],
    description:
      "Водолазка-боди сочетает облегающий силуэт, высокий воротник и конструкцию боди, позволяя создавать современные образы для кукольного гардероба.",
  },
  {
    id: 31,
    title: "Водолазка-боди",
    price: 450,
    isPublished: true,
    dollIds: [3],
    description:
      "Водолазка-боди сочетает облегающий силуэт, высокий воротник и конструкцию боди, позволяя создавать современные образы для кукольного гардероба.",
  },
  {
    id: 32,
    title: "Боди-бюстье «Миранда»",
    price: 590,
    isPublished: true,
    dollIds: [10],
  },
  {
    id: 33,
    title: "Нижнее белье",
    price: 490,
    isPublished: true,
    dollIds: [2, 3],
  },
  {
    id: 34,
    title: "Платье «Аргентина»",
    price: 650,
    isPublished: true,
    dollIds: [7],
  },
  {
    id: 35,
    title: "Нижнее белье",
    price: 490,
    isPublished: true,
    dollIds: [17],
  },
  {
    id: 36,
    title: "Колготки и чулки",
    price: 390,
    isPublished: true,
    dollIds: [17],
  },
  {
    id: 37,
    title: "Нижнее белье",
    price: 490,
    isPublished: true,
    dollIds: [4],
  },
  {
    id: 38,
    title: "Нижнее белье",
    price: 490,
    isPublished: true,
    dollIds: [1],
  },
  {
    id: 39,
    title: "Летнее платье с запахом",
    price: 550,
    isPublished: true,
    dollIds: [8],
  },
  {
    id: 40,
    title: "Платье «Колокольчик»",
    price: 450,
    isPublished: true,
    dollIds: [6],
  },
  {
    id: 41,
    title: "Платье «Рыбка»",
    price: 590,
    isPublished: true,
    dollIds: [4],
  },
];

// Файлы выкроек (по одному на формат). Пока не заполнены.
// Пример: { patternId: 1, format: "pdf-a4", label: "PDF для печати на A4", storageKey: "patterns/1/a4.pdf", sizeBytes: 1048576 }
const PATTERN_FILES_DATA = [];

const REVIEWS_DATA = [
  {
    author: "Елена Смирнова",
    doll: "Барби Made to Move",
    patternTitle: "Водолазка-боди для Барби стандарт",
    rating: 5,
    text: "Выкройка идеальная! Села на Йогу как влитая, никаких лишних складок. Контрольный квадрат на А4 совпал с первого раза.",
    isPublished: true,
  },
  {
    author: "Анастасия",
    doll: "MiniFee Chloe",
    patternTitle: "Кофточка и брюки клёш для MiniFee",
    rating: 5,
    text: "Найти хорошую выкройку на Минифи сложно, но этот комплект превзошел все ожидания! Спасибо за видео-пояснения.",
    isPublished: true,
  },
  {
    author: "Мария К.",
    doll: "Ken BMR1959",
    patternTitle: "Водолазка-боди для Ken",
    rating: 5,
    text: "Кен теперь одет стильно! Шьётся за полчаса, очень подробное описание.",
    isPublished: true,
  },
];

const SUBSCRIBERS_DATA = [{ email: "demo@goose.ru", promoCode: "GOOSE10" }];

const MENU_ITEMS_DATA = [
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

const DEMO_CART_PATTERN_IDS = [27, 19];
const DEMO_WISHLIST_PATTERN_IDS = [27, 21, 22];

async function main() {
  console.log("🌱 Наполнение базы данных goose начальными данными...");

  // 1. Категории кукол
  for (const cat of DOLL_CATEGORIES) {
    await prisma.dollCategory.upsert({
      where: { id: cat.id },
      update: {
        slug: cat.slug,
        name: cat.name,
        displayOrder: cat.displayOrder,
      },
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
  for (const {
    dollIds,
    id,
    description = null,
    ...patternData
  } of PATTERNS_DATA) {
    await prisma.pattern.upsert({
      where: { id },
      update: {
        ...patternData,
        description,
        dolls: { set: dollIds.map((dollId) => ({ id: dollId })) },
      },
      create: {
        ...patternData,
        description,
        dolls: { connect: dollIds.map((dollId) => ({ id: dollId })) },
      },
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
  const demoPasswordHash = crypto
    .scryptSync("password123", demoSalt, 64)
    .toString("hex");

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
    await prisma.review.createMany({ data: REVIEWS_DATA });
    console.log("✓ Отзывы: " + REVIEWS_DATA.length);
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
