import { useMemo } from "react";
import { useCurrentUser } from "@/api/auth";
import { usePurchasedPatterns } from "@/api/orders";

export function usePurchasedPatternIds() {
  const { data: user } = useCurrentUser();
  const isAuthenticated = Boolean(user);

  const { data, isLoading } = usePurchasedPatterns(isAuthenticated);

  const purchasedIds = useMemo(() => {
    const ids = new Set<number>();
    if (!isAuthenticated) return ids;

    for (const item of data?.items ?? []) {
      ids.add(item.patternId);
    }
    return ids;
  }, [data?.items, isAuthenticated]);

  const isPurchased = useMemo(
    () => (patternId: number) => purchasedIds.has(patternId),
    [purchasedIds],
  );

  return {
    purchasedIds,
    isPurchased,
    isLoading: isAuthenticated ? isLoading : false,
  };
}
