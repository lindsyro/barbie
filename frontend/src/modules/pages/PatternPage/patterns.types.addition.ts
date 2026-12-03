// Добавьте в @shared/types/patterns.d.ts

export interface PatternFileInfo {
  id: number;
  /** Например "pdf-a4", "pdf-a0", "projector" */
  format: string;
  label: string | null;
  sizeBytes: number | null;
}

/** GET /api/patterns/:id */
export type PatternDetails = Pick<
  PatternItem,
  "id" | "title" | "price" | "dolls"
> & {
  files: PatternFileInfo[];
};

/** GET /api/patterns/:id/reviews */
export interface PatternReview {
  id: number;
  author: string;
  doll: string;
  rating: number;
  text: string;
  /** ISO-строка даты */
  createdAt: string;
}
