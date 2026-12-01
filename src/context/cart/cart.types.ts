import type { Product } from "@/types/product";

export interface CartItem extends Product {
  quantity: number;
}

export interface CartState {
  items: CartItem[];
}

export type CartAction =
  | { type: "ADD_ITEM"; product: Product }
  | { type: "DECREASE_ITEM"; productId: Product["id"] }
  | { type: "REMOVE_ITEM"; productId: Product["id"] }
  | { type: "CLEAR_CART" }
  | { type: "HYDRATE_CART"; items: CartItem[] };

export interface CartContextValue {
  items: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isHydrated: boolean;
  addToCart: (product: Product) => void;
  decreaseQuantity: (productId: Product["id"]) => void;
  removeFromCart: (productId: Product["id"]) => void;
  clearCart: () => void;
}
