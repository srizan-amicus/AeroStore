import { useCallback, useEffect, useRef, useState } from "react";

import useFetch from "@/hooks/useFetch";
import type { PaginatedProducts } from "@/services/product-api";
import { fetchProducts } from "@/services/product-api";
import type { Product } from "@/types/product";

export default function useProducts() {
  const fetcher = useCallback(
    (signal: AbortSignal) => fetchProducts(signal),
    [],
  );

  const {
    data,
    isLoading,
    isRefreshing,
    error,
    refresh: refreshFirstPage,
  } = useFetch<PaginatedProducts>(fetcher);

  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);

  const nextSkip = useRef(0);
  const productCount = useRef(0);

  const loadMoreController = useRef<AbortController | null>(null);
  const isLoadingMoreRef = useRef(false);

  // Sync the first page whenever it loads or refreshes.
  useEffect(() => {
    if (!data) return;

    setProducts(data.products);
    setTotal(data.total);

    productCount.current = data.products.length;
    nextSkip.current = data.skip + data.products.length;

    setLoadMoreError(null);
  }, [data]);

  // Cancel any ongoing pagination request on unmount.
  useEffect(() => {
    return () => {
      loadMoreController.current?.abort();
    };
  }, []);

  const loadMore = useCallback(async () => {
    if (
      isLoading ||
      isRefreshing ||
      isLoadingMoreRef.current ||
      productCount.current >= total
    ) {
      return;
    }

    const controller = new AbortController();

    loadMoreController.current = controller;
    isLoadingMoreRef.current = true;

    setIsLoadingMore(true);
    setLoadMoreError(null);

    try {
      const result = await fetchProducts(controller.signal, nextSkip.current);

      if (controller.signal.aborted) return;

      productCount.current += result.products.length;
      nextSkip.current = result.skip + result.products.length;

      setProducts((currentProducts) => [
        ...currentProducts,
        ...result.products,
      ]);

      setTotal(result.total);
    } catch (err) {
      if (controller.signal.aborted) return;

      setLoadMoreError(
        err instanceof Error ? err.message : "Failed to load more products.",
      );
    } finally {
      if (!controller.signal.aborted) {
        isLoadingMoreRef.current = false;
        setIsLoadingMore(false);
        loadMoreController.current = null;
      }
    }
  }, [isLoading, isRefreshing, total]);

  const refresh = useCallback(() => {
    loadMoreController.current?.abort();
    loadMoreController.current = null;

    isLoadingMoreRef.current = false;

    setIsLoadingMore(false);
    setLoadMoreError(null);

    refreshFirstPage();
  }, [refreshFirstPage]);

  return {
    products,
    isLoading,
    isRefreshing,
    isLoadingMore,
    hasMore: products.length < total,
    error: loadMoreError ?? error,
    refresh,
    loadMore,
  };
}
