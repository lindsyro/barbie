import { Notice } from "@/modules/components";

export const PatternNotification = () => {
  return (
    <div className="pattern-page__details-notes">


      <div className="pattern-page__block">
        <p className="pattern-page__subtitle">Что входит в комплект</p>
        <ul className="pattern-page__list">
          <li>Выкройка в формате PDF.</li>
          <li>Инструкция по пошиву.</li>
        </ul>
      </div>

      <div className="pattern-page__block">
        <p className="pattern-page__subtitle">Как получить выкройку</p>
        <p className="pattern-page__note-text">
          После подтверждения оплаты вы получите доступ к скачиванию цифровых
          файлов.
        </p>
      </div>

      <Notice
        message="Обратите внимание: это электронная выкройка, а не
        готовое изделие. Физический товар не отправляется."
      ></Notice>
    </div>
  );
};
