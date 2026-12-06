import "./patternCardSkeleton.css";

/**
 * Заглушка одной карточки выкройки на время загрузки.
 * Повторяет форму PatternCard: если меняете размеры карточки, поправьте и этот файл.
 */
export const PatternCardSkeleton = () => (
  <div className="pattern-card-skeleton" aria-hidden="true">
    <div className="pattern-card-skeleton__img" />
    <div className="pattern-card-skeleton__body">
      <div className="pattern-card-skeleton__line pattern-card-skeleton__line--title" />
      <div className="pattern-card-skeleton__line pattern-card-skeleton__line--subtitle" />
      <div className="pattern-card-skeleton__footer">
        <div className="pattern-card-skeleton__line pattern-card-skeleton__line--price" />
        <div className="pattern-card-skeleton__line pattern-card-skeleton__line--btn" />
      </div>
    </div>
  </div>
);