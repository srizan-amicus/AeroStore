import type { CartItem } from "@/context/cart/cart.types";
import type { ShippingFormData, ShippingMethod } from "@/types/checkout";

export type OrderStatus = "processing" | "shipped" | "delivered" | "cancelled";

export interface Order {
  id: string;
  createdAt: string;
  items: CartItem[];
  shippingDetails: ShippingFormData;
  shippingMethod: ShippingMethod;
  shippingCost: number;
  subtotal: number;
  total: number;
  status: OrderStatus;
}

export interface CreateOrderInput {
  items: CartItem[];
  shippingDetails: ShippingFormData;
  shippingMethod: ShippingMethod;
  shippingCost: number;
}
