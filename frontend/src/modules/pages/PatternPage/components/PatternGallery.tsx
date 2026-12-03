import { useState } from "react";

interface PatternGalleryProps {
  images: string[];
  alt: string;
}

export const PatternGallery = ({ images, alt }: PatternGalleryProps) => {
  const [index, setIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="pattern-gallery pattern-gallery--empty">
        Фото скоро появятся
      </div>
    );
  }

  const count = images.length;
  const current = images[index];
  const goPrev = () => setIndex((i) => (i - 1 + count) % count);
  const goNext = () => setIndex((i) => (i + 1) % count);

  return (
    <div className="pattern-gallery">
      <div className="pattern-gallery__main">
        <img
          className="pattern-gallery__img"
          src={current}
          alt={`${alt}, фото ${index + 1} из ${count}`}
        />

        {count > 1 && (
          <>
            <button
              type="button"
              className="pattern-gallery__arrow pattern-gallery__arrow--prev"
              onClick={goPrev}
              aria-label="Предыдущее фото"
            >
              ‹
            </button>
            <button
              type="button"
              className="pattern-gallery__arrow pattern-gallery__arrow--next"
              onClick={goNext}
              aria-label="Следующее фото"
            >
              ›
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <ul className="pattern-gallery__thumbs">
          {images.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                className={`pattern-gallery__thumb ${i === index ? "pattern-gallery__thumb--active" : ""}`}
                onClick={() => setIndex(i)}
                aria-label={`Показать фото ${i + 1}`}
                aria-current={i === index}
              >
                <img src={src} alt="" loading="lazy" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
