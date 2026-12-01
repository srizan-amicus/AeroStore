import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { cartReducer, initialCartState } from "./cart.reducer";
import { loadCart, saveCart } from "./cart.storage";
import type { CartContextValue } from "./cart.types";

const CartContext = createContext<CartContextValue | undefined>(undefined);

interface CartProviderProps {
  children: ReactNode;
}

export function CartProvider({ children }: CartProviderProps) {
  const [state, dispatch] = useReducer(cartReducer, initialCartState);

  const [isHydrated, setIsHydrated] = useState(false);

  const writeQueue = useRef<Promise<void>>(Promise.resolve());

  // Load saved cart when the app starts.
  useEffect(() => {
    let isActive = true;

    async function initializeCart() {
      const savedCart = await loadCart();

      if (isActive) {
        dispatch({
          type: "HYDRATE_CART",
          items: savedCart,
        });

        setIsHydrated(true);
      }
    }

    initializeCart();

    return () => {
      isActive = false;
    };
  }, []);

  // Save cart whenever its items change.
  useEffect(() => {
    if (!isHydrated) return;

    writeQueue.current = writeQueue.current.then(() => saveCart(state.items));
  }, [state.items, isHydrated]);

  // Calculate cart values and expose cart functions.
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
      isHydrated,

      addToCart: (product) =>
        dispatch({
          type: "ADD_ITEM",
          product,
        }),

      decreaseQuantity: (productId) =>
        dispatch({
          type: "DECREASE_ITEM",
          productId,
        }),

      removeFromCart: (productId) =>
        dispatch({
          type: "REMOVE_ITEM",
          productId,
        }),

      clearCart: () =>
        dispatch({
          type: "CLEAR_CART",
        }),
    };
  }, [state.items, isHydrated]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// Custom hook to access cart context.
export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider.");
  }

  return context;
}
