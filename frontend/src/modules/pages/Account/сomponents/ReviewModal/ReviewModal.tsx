import React, { useEffect, useState } from "react";
import { Modal } from "@/modules/components/Modal/Modal"; // проверьте путь к вашему Modal
import { useCreateReview } from "@/api/reveiws";
import "./reviewModal.css";

export interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  patternId: number;
  patternTitle: string;
  defaultAuthor?: string;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({
  isOpen,
  onClose,
  patternId,
  patternTitle,
  defaultAuthor = "",
}) => {
  const [rating, setRating] = useState<number>(5);
  const [author, setAuthor] = useState<string>(defaultAuthor);
  const [text, setText] = useState<string>("");
  const [formError, setFormError] = useState<string | null>(null);

  const createReview = useCreateReview();

  useEffect(() => {
    if (isOpen) {
      setRating(5);
      setAuthor(defaultAuthor);
      setText("");
      setFormError(null);
      createReview.reset();
    }
  }, [isOpen, defaultAuthor]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedText = text.trim();
    const trimmedAuthor = author.trim();

    if (!trimmedAuthor) {
      setFormError("Укажите ваше имя");
      return;
    }

    if (!trimmedText) {
      setFormError("Напишите текст отзыва");
      return;
    }

    try {
      await createReview.mutateAsync({
        patternId,
        rating,
        author: trimmedAuthor,
        text: trimmedText,
      });
      onClose();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Не удалось отправить отзыв",
      );
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Отзыв о выкройке: ${patternTitle}`}
      maxWidth="460px"
    >
      <form className="review-modal__form" onSubmit={handleSubmit}>
        <div className="review-modal__header">
          <h2 className="review-modal__title">Ваш отзыв</h2>
          <p className="review-modal__subtitle">{patternTitle}</p>
        </div>

        <div className="review-modal__field">
          <span className="review-modal__label">Оценка</span>
          <div
            className="review-modal__stars"
            role="radiogroup"
            aria-label="Оценка от 1 до 5"
          >
            {[1, 2, 3, 4, 5].map((value) => {
              const active = value <= rating;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  aria-label={`${value} из 5`}
                  className={`review-modal__star ${
                    active ? "review-modal__star--active" : ""
                  }`}
                  onClick={() => setRating(value)}
                >
                  ★
                </button>
              );
            })}
          </div>
        </div>

        <label className="review-modal__field">
          <span className="review-modal__label">Имя</span>
          <input
            type="text"
            className="review-modal__input"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Например, Елена"
            maxLength={80}
          />
        </label>

        <label className="review-modal__field">
          <span className="review-modal__label">Отзыв</span>
          <textarea
            className="review-modal__textarea"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Как села выкройка, понятна ли инструкция?"
            rows={4}
            maxLength={1500}
          />
        </label>

        {formError ? (
          <p className="review-modal__error" role="alert">
            {formError}
          </p>
        ) : null}

        <div className="review-modal__actions">
          <button
            type="button"
            className="review-modal__cancel-btn"
            onClick={onClose}
            disabled={createReview.isPending}
          >
            Отмена
          </button>
          <button
            type="submit"
            className="review-modal__submit-btn"
            disabled={createReview.isPending}
          >
            {createReview.isPending ? "Отправка..." : "Отправить отзыв"}
          </button>
        </div>
      </form>
    </Modal>
  );
};
