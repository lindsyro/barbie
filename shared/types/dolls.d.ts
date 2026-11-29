/**
 * Категория кукол (DollCategory)
 */
export interface DollCategory {
  id: number;
  slug: string;
  name: string;
  displayOrder: number;
  dolls?: DollItem[];
}

/**
 * Элемент куклы со связанной категорией (DollItem)
 */
export interface DollItem {
  id: number;
  fileName: string;
  nameEn: string;
  nameRu: string;
  height: number;
  measurementsFileName?: string | null;
  categoryId: number;
  category: DollCategory;
}

/**
 * Детальная информация о кукле с подходящими выкройками (для GET /api/dolls/:id)
 */
export interface DollPatternsItem extends DollItem {
  patterns?: Array<{
    id: number;
    title: string;
    price: number;
  }>;
}
