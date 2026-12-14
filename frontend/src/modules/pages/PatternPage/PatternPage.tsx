import { useLocation, useNavigate, useParams } from "react-router";
import { usePattern } from "@/api/patterns.ts";
import { Notice, PageHeaderBar } from "@/modules/components/index.ts";
import type { BreadcrumbItem } from "@/modules/components/PageHeaderBar/components/Breadcrumbs/Breadcrumbs.tsx";
import { PatternGallery } from "./components/PatternGallery.tsx";
import { getPatternImages } from "@/modules/components/PatternCard/utils/patternImages.ts";
import { CartButton } from "@/modules/components/PatternCard/CartButton.tsx";
import { WishlistButton } from "@/modules/components/PatternCard/WishlistButton.tsx";
import { PatternNotification } from "./components/PatternNotification.tsx";
import "./patternPage.css";
import { usePatternReviews } from "./hooks/usePatternReviews.ts";
import { PatternReviews } from "./components/PatternReviews.tsx";

interface LocationState {
  categorySlug?: string;
}

export const PatternPage = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const state = (location.state as LocationState | null) ?? null;

  const parsedId = Number(id);
  const patternId =
    Number.isInteger(parsedId) && parsedId > 0 ? parsedId : undefined;

  const { data: pattern, isLoading, isError } = usePattern(patternId);
  const { data: reviews = [], isLoading: isReviewsLoading } =
    usePatternReviews(patternId);
      const avgRating =
    reviews.length > 0
      ? (
          reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
        ).toFixed(1)
      : null;

  const activeCategory = pattern
    ? (pattern.dolls.find((d) => d.category.slug === state?.categorySlug)
        ?.category ?? pattern.dolls[0]?.category)
    : undefined;

  const breadcrumbItems: BreadcrumbItem[] = [
    { label: "Каталог", to: "/catalog" },
    ...(activeCategory
      ? [{ label: activeCategory.name, to: `/catalog/${activeCategory.slug}` }]
      : []),
    { label: "Выкройка" },
  ];

  const images = pattern ? getPatternImages(pattern.id) : [];

  return (
    <div className="page-container pattern-page">
      <PageHeaderBar
        title={pattern?.title ?? "Выкройка"}
        breadcrumbItems={breadcrumbItems}
      />

      {isLoading ? (
        <Notice message="Загрузка" />
      ) : isError ? (
        <Notice
          variant="error"
          message="Не удалось загрузить выкройки. Проверьте соединение."
        />
      ) : !pattern ? (
        <Notice
          message="Выкройка не найдена, возможно, она больше недоступна."
          action={{
            label: "В каталог",
            onClick: () => {
              navigate("/catalog");
            },
          }}
        />
      ) : (
        <div className="pattern-page__main">
          <PatternGallery
            key={pattern.id}
            images={images}
            alt={pattern.title}
          />

          <section className="pattern-page__info" aria-label="О выкройке">
            {pattern.dolls.length > 0 && (
              <>
                <span className="catalog-card__doll-fit">
                  {pattern.dolls.map((doll) => doll.nameRu).join(" | ")}
                </span>
                <span className="pattern-page__note-text">
                  Посадка изделия может немного различаться в зависимости от
                  особенностей фигуры куклы и выбранной ткани.
                </span>
              </>
            )}
            <p>{pattern.description}</p>
            <PatternNotification />
            <div className="pattern-page__purchase-row">
              <a href="#reviews" className="pattern-reviews__anchor">
                ★ {avgRating} Отзывы ({reviews.length})
              </a>
              <WishlistButton patternId={pattern.id} title={pattern.title} />
              <span className="pattern-page__price">{pattern.price} ₽</span>
              <CartButton patternId={pattern.id} title={pattern.title} />
            </div>
          </section>
          
          {reviews.length > 0 && (
            <PatternReviews reviews={reviews} isLoading={isReviewsLoading} />
          )}
        </div>
      )}
    </div>
  );
};
