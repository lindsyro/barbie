export interface PatternItem {
  id: number;
  title: string;
  price: number;
  dolls: {
    id: number;
    nameRu: string;
    nameEn: string;
    category: { id: number; slug: string; name: string };
  }[];
  description?: string;
}
