import type { CartAction, CartState } from "./cart.types";

export const initialCartState: CartState = {
  items: [],
};

export function cartReducer(state: CartState, action: CartAction): CartState {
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
        items: [
          ...state.items,
          {
            ...action.product,
            quantity: 1,
          },
        ],
      };
    }

    case "DECREASE_ITEM": {
      const existingItem = state.items.find(
        (item) => item.id === action.productId,
      );

      if (!existingItem) return state;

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
      return initialCartState;

    case "HYDRATE_CART":
      return {
        items: action.items,
      };

    default:
      return state;
  }
}
