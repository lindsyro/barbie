import type { PatternReview } from "../hooks/usePatternReviews.ts";

interface PatternReviewsProps {
  reviews: PatternReview[];
  isLoading?: boolean;
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const PatternReviews = ({ reviews, isLoading }: PatternReviewsProps) => {
  const avgRating =
    reviews.length > 0
      ? (
          reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
        ).toFixed(1)
      : null;

  return (
    <section
      id="reviews"
      className="pattern-reviews"
      aria-labelledby="pattern-reviews-title"
    >
      <div className="pattern-reviews__header">
        <div>
          <h2 id="pattern-reviews-title" className="pattern-reviews__title">
            Отзывы
          </h2>
          {reviews.length > 0 && (
            <p className="pattern-reviews__summary">
              <span className="pattern-reviews__stars" aria-hidden="true">
                ★ {avgRating}
              </span>
              <span>
                · {reviews.length}{" "}
                {reviews.length === 1
                  ? "отзыв"
                  : reviews.length < 5
                    ? "отзыва"
                    : "отзывов"}
              </span>
            </p>
          )}
        </div>
      </div>

      {isLoading ? (
        <p className="pattern-reviews__empty">Загружаем отзывы…</p>
      ) : reviews.length === 0 ? (
        <p className="pattern-reviews__empty">
          Пока нет отзывов для этой выкройки.
        </p>
      ) : (
        <ul className="pattern-reviews__list">
          {reviews.map((review) => (
            <li key={review.id} className="pattern-reviews__card">
              <div className="pattern-reviews__meta">
                <div>
                  <span className="pattern-reviews__author">
                    {review.author}
                  </span>
                  {review.doll && (
                    <span className="pattern-reviews__doll">
                      · {review.doll}
                    </span>
                  )}
                </div>
                <div className="pattern-reviews__right-meta">
                  <span
                    className="pattern-reviews__rating"
                    aria-label={`Оценка ${review.rating} из 5`}
                  >
                    {"★".repeat(review.rating)}
                    <span className="pattern-reviews__rating-muted">
                      {"★".repeat(Math.max(0, 5 - review.rating))}
                    </span>
                  </span>
                  {review.createdAt && (
                    <time
                      className="pattern-reviews__date"
                      dateTime={review.createdAt}
                    >
                      {formatDate(review.createdAt)}
                    </time>
                  )}
                </div>
              </div>
              <p className="pattern-reviews__text">{review.text}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};