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
}

/** Полные детали выкройки */
export interface PatternDetails extends PatternItem {
  description: string;
  dimensions: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  images: string[];
  createdAt: string; // ISO
}
