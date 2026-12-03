import { Link, useParams } from "react-router";
// import { Breadcrumbs } from "@/modules/components/index.ts";
import { usePatternDetails } from "@/api/patternDetails.ts";
import type { PatternDetails } from "@shared/types/patterns.d.ts";
import { getPatternImages } from "@/modules/pages/Catalog/utils/patternImages.ts";
import { PatternGallery } from "./components/PatternGallery.tsx";
import { PatternActions } from "./components/PatternActions.tsx";
import { PatternReviews } from "./components/PatternReviews.tsx";
import "../pages.css";
import "./patternPage.css";

const BREADCRUMBS = [
  { label: "Главная", to: "/" },
  { label: "Каталог", to: "/catalog" },
];

const formatFileSize = (bytes: number): string =>
  bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} МБ`
    : `${Math.max(1, Math.round(bytes / 1024))} КБ`;

/** Содержимое страницы, когда выкройка загружена */
const PatternContent = ({ pattern }: { pattern: PatternDetails }) => {
  const images = getPatternImages(pattern.id);

  return (
    <>
      <div className="pattern-page__main">
        {/* key: при переходе на другую выкройку галерея начинается с первого фото */}
        <PatternGallery key={pattern.id} images={images} alt={pattern.title} />

        <section className="pattern-page__info" aria-label="О выкройке">
          <h1 className="pattern-page__title">{pattern.title}</h1>

          {pattern.dolls.length > 0 && (
            <div className="pattern-page__block">
              <h2 className="pattern-page__subtitle">Подходит для кукол</h2>
              <ul className="pattern-page__dolls">
                {pattern.dolls.map((doll) => (
                  <li key={doll.id}>
                    <Link
                      className="pattern-page__doll-chip"
                      to={`/catalog/${doll.category.slug}/${doll.id}`}
                    >
                      {doll.nameRu}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="pattern-page__price">{pattern.price} ₽</p>

          <PatternActions patternId={pattern.id} title={pattern.title} />

          {pattern.files.length > 0 && (
            <div className="pattern-page__block">
              <h2 className="pattern-page__subtitle">Что входит в выкройку</h2>
              <ul className="pattern-page__files">
                {pattern.files.map((file) => (
                  <li key={file.id} className="pattern-page__file">
                    <span>{file.label ?? file.format}</span>
                    {file.sizeBytes !== null && (
                      <span className="pattern-page__file-size">
                        {formatFileSize(file.sizeBytes)}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
              <p className="pattern-page__note">
                PDF отправляется мгновенно после оплаты
              </p>
            </div>
          )}
        </section>
      </div>

      <PatternReviews patternId={pattern.id} />
    </>
  );
};

export const PatternPage = () => {
  const { id } = useParams<{ id: string }>();
  const parsedId = Number(id);
  const patternId =
    Number.isInteger(parsedId) && parsedId > 0 ? parsedId : undefined;

  const { data: pattern, isLoading, isError } = usePatternDetails(patternId);

  let content;
  if (isLoading) {
    content = (
      <p className="pattern-page__state" aria-busy="true">
        Загрузка выкройки...
      </p>
    );
  } else if (isError) {
    content = (
      <div className="pattern-page__state">
        <h2>Не удалось загрузить выкройку</h2>
        <p>Проверьте соединение и попробуйте обновить страницу.</p>
      </div>
    );
  } else if (!pattern) {
    // Некорректный адрес или выкройки не существует (404)
    content = (
      <div className="pattern-page__state">
        <h2>Выкройка не найдена</h2>
        <p>
          Возможно, она больше недоступна. <Link to="/catalog">Вернуться в каталог</Link>
        </p>
      </div>
    );
  } else {
    content = <PatternContent pattern={pattern} />;
  }

  return (
    <div className="page-container pattern-page">
      <div className="page-top-bar">
        {/* <Breadcrumbs items={BREADCRUMBS} current={pattern?.title ?? "Выкройка"} /> */}
      </div>
      {content}
    </div>
  );
};
