// Footer/footerData.ts
// Всё, что можно править в футере без кода компонента.
// Колонка «Выкройки кукол» сюда не входит: она собирается из каталога автоматически.

export interface FooterLinkData {
  label: string;
  /** Путь на сайте (/...), http(s)://, mailto: или tel: */
  url: string;
  target?: "_self" | "_blank";
}

export interface FooterColumnData {
  title: string;
  links: FooterLinkData[];
}

/** Заголовок автоматической колонки с категориями каталога */
export const FOOTER_CATALOG_TITLE = "Выкройки кукол";

/** Текст бренда: каждая строка выводится отдельным абзацем */
export const FOOTER_BRAND_TEXT: string[] = [
  "Искусство кукольной моды.",
  "Создавайте стильную одежду для любимых кукол с нашими PDF-выкройками и подробными видеоуроками.",
  "От первой строчки до маленького шедевра — вместе с GOOSE.",
];

/** Колонки со ссылками (после колонки с категориями) */
export const FOOTER_STATIC_COLUMNS: FooterColumnData[] = [
  {
    title: "Покупателям",
    links: [
      { label: "Выбрать куклу", url: "/dolls" },
      { label: "Мерки кукол", url: "/measurements" },
      { label: "Личный кабинет", url: "/account" },
      { label: "Условия покупки", url: "/shopping-terms" },
      { label: "Отзывы мастериц", url: "/reviews" },
    ],
  },
];

export const FOOTER_SOCIAL: FooterColumnData = {
  title: "МЫ В СЕТИ",
  links: [
    { label: "ВКонтакте", url: "https://vk.com", target: "_blank" },
    { label: "Ozon", url: "https://ozon.ru", target: "_blank" },
    { label: "Rutube", url: "https://rutube.ru", target: "_blank" },
  ],
};

export const FOOTER_SUPPORT = {
  email: "support@goose-fashion.ru",
  hint: "Отвечаем ежедневно с 10:00 до 20:00",
};

export const FOOTER_LEGAL_LINKS: FooterLinkData[] = [
  { label: "Политика конфиденциальности", url: "/privacy" },
  { label: "Договор публичной оферты", url: "/terms" },
  { label: "Cookies", url: "/cookies" },
];
