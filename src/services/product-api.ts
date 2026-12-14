import type { Product } from "@/types/product";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;

const PAGE_SIZE = 20;

interface ApiProduct {
  id: number;
  title: string;
  price: number;
  category: string;
  rating: number;
  thumbnail: string;
}

interface ApiProductsResponse {
  products: ApiProduct[];
  total: number;
  skip: number;
  limit: number;
}

export interface PaginatedProducts {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

export async function fetchProducts(
  signal?: AbortSignal,
  skip = 0,
): Promise<PaginatedProducts> {
  if (!API_BASE_URL) {
    throw new Error("EXPO_PUBLIC_API_BASE_URL is not configured.");
  }

  const response = await fetch(
    `${API_BASE_URL}/products?limit=${PAGE_SIZE}&skip=${skip}`,
    { signal },
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch products. Status: ${response.status}`);
  }

  const data: unknown = await response.json();

  if (
    typeof data !== "object" ||
    data === null ||
    !("products" in data) ||
    !("total" in data) ||
    !("skip" in data) ||
    !("limit" in data) ||
    !Array.isArray(data.products)
  ) {
    throw new Error("Invalid product data received from API.");
  }

  const result = data as ApiProductsResponse;

  return {
    products: result.products.map((item) => ({
      id: String(item.id),
      title: item.title,
      price: item.price,
      category: item.category,
      rating: item.rating,
      image: item.thumbnail,
    })),
    total: result.total,
    skip: result.skip,
    limit: result.limit,
  };
}
