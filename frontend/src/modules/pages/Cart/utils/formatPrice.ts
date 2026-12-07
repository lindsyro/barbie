/** 1500 -> "1 500 ₽" */
export const formatPrice = (value: number): string =>
  `${value.toLocaleString("ru-RU")} ₽`;
