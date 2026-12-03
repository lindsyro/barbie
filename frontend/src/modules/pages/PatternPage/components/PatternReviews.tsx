import { usePatternReviews } from "@/api/reviews.ts";

interface PatternReviewsProps {
  patternId: number;
}

const Stars = ({ rating }: { rating: number }) => (
  <span className="pattern-reviews__stars" role="img" aria-label={`Оценка: ${rating} из 5`}>
    {"★".repeat(rating)}
    {"☆".repeat(Math.max(0, 5 - rating))}
  </span>
);

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("ru-RU", { year: "numeric", month: "long" });

export const PatternReviews = ({ patternId }: PatternReviewsProps) => {
  const { data: reviews = [], isLoading, isError } = usePatternReviews(patternId);

  const average =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

  return (
    <section className="pattern-reviews" aria-labelledby="pattern-reviews-title">
      <div className="pattern-reviews__header">
        <h2 id="pattern-reviews-title" className="pattern-reviews__title">
          Отзывы
          {reviews.length > 0 && (
            <span className="pattern-reviews__count"> · {reviews.length}</span>
          )}
        </h2>
        {reviews.length > 0 && (
          <div className="pattern-reviews__summary">
            <Stars rating={Math.round(average)} />
            <span>{average.toFixed(1)}</span>
          </div>
        )}
      </div>

      {isLoading ? (
        <p className="pattern-reviews__state" aria-busy="true">
          Загрузка отзывов...
        </p>
      ) : isError ? (
        <p className="pattern-reviews__state">Не удалось загрузить отзывы.</p>
      ) : reviews.length === 0 ? (
        <p className="pattern-reviews__state">
          Пока нет отзывов. Станьте первой, кто поделится впечатлениями.
        </p>
      ) : (
        <ul className="pattern-reviews__list">
          {reviews.map((review) => (
            <li key={review.id} className="pattern-reviews__item">
              <div className="pattern-reviews__meta">
                <strong className="pattern-reviews__author">{review.author}</strong>
                <Stars rating={review.rating} />
                <time className="pattern-reviews__date" dateTime={review.createdAt}>
                  {formatDate(review.createdAt)}
                </time>
              </div>
              <p className="pattern-reviews__text">{review.text}</p>
              {review.doll && (
                <p className="pattern-reviews__doll">Кукла: {review.doll}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
