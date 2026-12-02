import { useCallback } from "react";

import useFetch from "@/hooks/useFetch";
import { fetchProducts } from "@/services/product-api";
import type { Product } from "@/types/product";

export default function useProducts() {
  const fetcher = useCallback(
    (signal: AbortSignal) => fetchProducts(signal),
    [],
  );

  const { data, isLoading, isRefreshing, error, refresh } =
    useFetch<Product[]>(fetcher);

  return {
    products: data ?? [],
    isLoading,
    isRefreshing,
    error,
    refresh,
  };
}
