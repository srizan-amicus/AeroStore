import { useCallback, useMemo, useState } from "react";

import useDebounce from "@/hooks/useDebounce";
import type { Product } from "@/types/product";

export type SortOption =
  | "default"
  | "price-low-high"
  | "price-high-low"
  | "rating";

export default function useProductFilters(products: Product[]) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortOption, setSortOption] = useState<SortOption>("default");

  const debouncedSearchQuery = useDebounce(searchQuery, 400);

  const categories = useMemo(
    () => ["All", ...new Set(products.map((product) => product.category))],
    [products],
  );

  const filteredProducts = useMemo(() => {
    const query = debouncedSearchQuery.trim().toLowerCase();

    const filtered = products.filter((product) => {
      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;

      const matchesSearch =
        !query ||
        product.title.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });

    if (sortOption === "default") {
      return filtered;
    }

    return filtered.sort((a, b) => {
      switch (sortOption) {
        case "price-low-high":
          return a.price - b.price;

        case "price-high-low":
          return b.price - a.price;

        case "rating":
          return b.rating - a.rating;

        default:
          return 0;
      }
    });
  }, [products, debouncedSearchQuery, selectedCategory, sortOption]);

  const resetFilters = useCallback(() => {
    setSearchQuery("");
    setSelectedCategory("All");
    setSortOption("default");
  }, []);

  return {
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    sortOption,
    setSortOption,
    categories,
    filteredProducts,
    resetFilters,
  };
}
