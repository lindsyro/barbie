import { ExclamationIcon } from "@/modules/components/icons/index.ts";
import "./notice.css";

export interface NoticeAction {
  label: string;
  onClick: () => void;
}

export interface NoticeProps {
  /** Короткое сообщение в одну строку */
  message: string;
  /** info — обычное сообщение (по умолчанию), error — ошибка (красная плашка) */
  variant?: "info" | "error";
  /** Необязательная кнопка справа, например «Сбросить фильтры» или «Повторить» */
  action?: NoticeAction;
  className?: string;
}

/** Компактная плашка для пустых состояний и ошибок (ничего не найдено, не удалось загрузить и т.п.) */
export const Notice = ({
  message,
  variant = "info",
  action,
  className,
}: NoticeProps) => {
  const classes = ["notice", `notice--${variant}`, className]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={classes}
      // Ошибку скринридер зачитывает сразу, обычное сообщение — когда освободится
      role={variant === "error" ? "alert" : "status"}
    >
      <div className="notice__content">
        <ExclamationIcon size={16} aria-hidden="true" />
        <span>{message}</span>
      </div>
      {action && (
        <button type="button" onClick={action.onClick} className="notice__btn">
          {action.label}
        </button>
      )}
    </div>
  );
};
