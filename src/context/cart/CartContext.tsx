import {
  createContext,
  useCallback,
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

export const CartContext = createContext<CartContextValue | undefined>(
  undefined,
);

interface CartProviderProps {
  children: ReactNode;
}

export function CartProvider({ children }: CartProviderProps) {
  const [state, dispatch] = useReducer(cartReducer, initialCartState);
  const [isHydrated, setIsHydrated] = useState(false);

  const writeQueue = useRef<Promise<void>>(Promise.resolve());

  // Restore the saved cart when the app starts.
  useEffect(() => {
    let isActive = true;

    async function initializeCart() {
      const savedCart = await loadCart();

      if (!isActive) return;

      dispatch({
        type: "HYDRATE_CART",
        items: savedCart,
      });

      setIsHydrated(true);
    }

    initializeCart();

    return () => {
      isActive = false;
    };
  }, []);

  // Persist cart changes after hydration.
  useEffect(() => {
    if (!isHydrated) return;

    writeQueue.current = writeQueue.current
      .catch((error) => {
        console.error("Previous cart write failed:", error);
      })
      .then(() => saveCart(state.items));
  }, [state.items, isHydrated]);

  const addToCart = useCallback(
    (product: Parameters<CartContextValue["addToCart"]>[0]) => {
      dispatch({ type: "ADD_ITEM", product });
    },
    [],
  );

  const decreaseQuantity = useCallback(
    (productId: Parameters<CartContextValue["decreaseQuantity"]>[0]) => {
      dispatch({ type: "DECREASE_ITEM", productId });
    },
    [],
  );

  const removeFromCart = useCallback(
    (productId: Parameters<CartContextValue["removeFromCart"]>[0]) => {
      dispatch({ type: "REMOVE_ITEM", productId });
    },
    [],
  );

  const clearCart = useCallback(() => {
    dispatch({ type: "CLEAR_CART" });
  }, []);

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
      addToCart,
      decreaseQuantity,
      removeFromCart,
      clearCart,
    };
  }, [
    state.items,
    isHydrated,
    addToCart,
    decreaseQuantity,
    removeFromCart,
    clearCart,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
