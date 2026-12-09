import AsyncStorage from "@react-native-async-storage/async-storage";

import type { Order } from "./order.types";

const ORDERS_STORAGE_KEY = "@aerostore/orders";

export async function loadOrders(): Promise<Order[]> {
  try {
    const storedOrders = await AsyncStorage.getItem(ORDERS_STORAGE_KEY);

    if (!storedOrders) {
      return [];
    }

    return JSON.parse(storedOrders) as Order[];
  } catch (error) {
    console.error("Failed to load orders:", error);
    return [];
  }
}

export async function saveOrders(orders: Order[]): Promise<void> {
  try {
    await AsyncStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch (error) {
    console.error("Failed to save orders:", error);
    throw error;
  }
}
