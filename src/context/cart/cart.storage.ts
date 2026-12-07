import AsyncStorage from "@react-native-async-storage/async-storage";

import type { CartItem } from "./cart.types";

const CART_STORAGE_KEY = "@aerostore/cart";

function isValidCartItem(item: unknown): item is CartItem {
  if (typeof item !== "object" || item === null) {
    return false;
  }

  const cartItem = item as Record<string, unknown>;

  return (
    (typeof cartItem.id === "string" || typeof cartItem.id === "number") &&
    typeof cartItem.title === "string" &&
    typeof cartItem.price === "number" &&
    typeof cartItem.quantity === "number" &&
    Number.isInteger(cartItem.quantity) &&
    cartItem.quantity >= 1 &&
    cartItem.quantity <= 10
  );
}

export async function loadCart(): Promise<CartItem[]> {
  try {
    const savedCart = await AsyncStorage.getItem(CART_STORAGE_KEY);

    if (!savedCart) return [];

    const parsedCart: unknown = JSON.parse(savedCart);

    if (!Array.isArray(parsedCart)) return [];

    return parsedCart.filter(isValidCartItem);
  } catch (error) {
    console.error("Failed to load cart:", error);
    return [];
  }
}

export async function saveCart(items: CartItem[]): Promise<void> {
  try {
    await AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.error("Failed to save cart:", error);
  }
}
