import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // Данные актуальны 5 минут (не перезапрашиваются при повторном открытии)
      gcTime: 1000 * 60 * 30, // Хранятся в кеше памяти 30 минут
      refetchOnWindowFocus: false, // Не спамить запросами при фокусе окна
      retry: 1,
    },
  },
});
