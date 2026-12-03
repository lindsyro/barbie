/**
 * Типы кукол и их категорий. Каждый тип соответствует ровно одному ответу API.
 */

/** Категория кукол (GET /api/dolls → вложена в куклу) */
export interface DollCategory {
  id: number;
  slug: string;
  name: string;
}

/** Кукла без категории: так она приходит внутри категории */
export interface Doll {
  id: number;
  fileName: string;
  nameEn: string;
  nameRu: string;
  /** Рост, см */
  height: number;
  measurementsFileName: string | null;
  categoryId: number;
}

/** Кукла со своей категорией (GET /api/dolls) */
export interface DollItem extends Doll {
  category: DollCategory;
}

/** Категория со списком кукол (GET /api/dolls/categories — для меню и каталога) */
export interface DollCategoryWithDolls extends DollCategory {
  dolls: Doll[];
}

/** Кукла с подходящими выкройками (GET /api/dolls/:id) */
export interface DollPatternsItem extends DollItem {
  patterns: Array<{
    id: number;
    title: string;
    price: number;
  }>;
}
