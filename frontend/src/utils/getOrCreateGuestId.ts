export function getOrCreateGuestId(): string {
  const STORAGE_KEY = "app_guest_id";
  let guestId = localStorage.getItem(STORAGE_KEY);

  if (!guestId) {
    // Генерируем случайный UUID встроенным методом браузера
    guestId = crypto.randomUUID();
    localStorage.setItem(STORAGE_KEY, guestId);
  }

  return guestId;
}
