import AsyncStorage from "@react-native-async-storage/async-storage";

import type { CartItem } from "./cart.types";

const CART_STORAGE_KEY = "@aerostore/cart";

// Retrieve saved cart
export async function loadCart(): Promise<CartItem[]> {
  try {
    const savedCart = await AsyncStorage.getItem(CART_STORAGE_KEY);

    if (!savedCart) return [];

    const parsedCart: unknown = JSON.parse(savedCart);

    if (!Array.isArray(parsedCart)) return [];

    return parsedCart as CartItem[];
  } catch (error) {
    console.error("Failed to load cart:", error);
    return [];
  }
}

// Save cart
export async function saveCart(items: CartItem[]): Promise<void> {
  try {
    const serializedCart = JSON.stringify(items);

    await AsyncStorage.setItem(CART_STORAGE_KEY, serializedCart);
  } catch (error) {
    console.error("Failed to save cart:", error);
  }
}
