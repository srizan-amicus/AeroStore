import {
    createContext,
    useContext,
    useMemo,
    useReducer,
    type ReactNode,
} from "react";

import type { Product } from "@/types/product";

export interface CartItem extends Product {
  quantity: number;
}

interface CartState {
  items: CartItem[];
}

type CartAction =
  | { type: "ADD_ITEM"; product: Product }
  | { type: "DECREASE_ITEM"; productId: Product["id"] }
  | { type: "REMOVE_ITEM"; productId: Product["id"] }
  | { type: "CLEAR_CART" };

interface CartContextValue {
  items: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (product: Product) => void;
  decreaseQuantity: (productId: Product["id"]) => void;
  removeFromCart: (productId: Product["id"]) => void;
  clearCart: () => void;
}

const initialState: CartState = {
  items: [],
};

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD_ITEM": {
      const existingItem = state.items.find(
        (item) => item.id === action.product.id,
      );

      if (existingItem) {
        return {
          items: state.items.map((item) =>
            item.id === action.product.id
              ? {
                  ...item,
                  quantity: Math.min(item.quantity + 1, 10),
                }
              : item,
          ),
        };
      }

      return {
        items: [...state.items, { ...action.product, quantity: 1 }],
      };
    }

    case "DECREASE_ITEM": {
      const existingItem = state.items.find(
        (item) => item.id === action.productId,
      );

      if (!existingItem) {
        return state;
      }

      if (existingItem.quantity <= 1) {
        return {
          items: state.items.filter((item) => item.id !== action.productId),
        };
      }

      return {
        items: state.items.map((item) =>
          item.id === action.productId
            ? { ...item, quantity: item.quantity - 1 }
            : item,
        ),
      };
    }

    case "REMOVE_ITEM":
      return {
        items: state.items.filter((item) => item.id !== action.productId),
      };

    case "CLEAR_CART":
      return initialState;

    default:
      return state;
  }
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

interface CartProviderProps {
  children: ReactNode;
}

export function CartProvider({ children }: CartProviderProps) {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  const value = useMemo<CartContextValue>(() => {
    const cartCount = state.items.reduce(
      (total, item) => total + item.quantity,
      0,
    );

    const cartSubtotal = state.items.reduce(
      (total, item) => total + item.price * item.quantity,
      0,
    );

    return {
      items: state.items,
      cartCount,
      cartSubtotal,

      addToCart: (product) => dispatch({ type: "ADD_ITEM", product }),

      decreaseQuantity: (productId) =>
        dispatch({ type: "DECREASE_ITEM", productId }),

      removeFromCart: (productId) =>
        dispatch({ type: "REMOVE_ITEM", productId }),

      clearCart: () => dispatch({ type: "CLEAR_CART" }),
    };
  }, [state.items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider.");
  }

  return context;
}
