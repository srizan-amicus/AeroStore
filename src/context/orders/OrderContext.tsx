import {
    createContext,
    useCallback,
    useEffect,
    useMemo,
    useReducer,
    useRef,
    useState,
} from "react";

import { initialOrderState, orderReducer } from "./order.reducer";
import { loadOrders, saveOrders } from "./order.storage";
import type { CreateOrderInput, Order } from "./order.types";

interface OrderContextValue {
  orders: Order[];
  isHydrated: boolean;
  createOrder: (input: CreateOrderInput) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: Order["status"]) => void;
}

export const OrderContext = createContext<OrderContextValue | null>(null);

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(orderReducer, initialOrderState);
  const [isHydrated, setIsHydrated] = useState(false);

  const ordersRef = useRef<Order[]>([]);
  const writeQueue = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let isMounted = true;

    async function hydrateOrders() {
      const storedOrders = await loadOrders();

      if (!isMounted) return;

      ordersRef.current = storedOrders;
      dispatch({
        type: "HYDRATE_ORDERS",
        orders: storedOrders,
      });
      setIsHydrated(true);
    }

    void hydrateOrders();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    ordersRef.current = state.orders;

    if (!isHydrated) return;

    writeQueue.current = writeQueue.current
      .catch(() => undefined)
      .then(() => saveOrders(state.orders));
  }, [state.orders, isHydrated]);

  const createOrder = useCallback(
    async (input: CreateOrderInput): Promise<Order> => {
      if (!isHydrated) {
        throw new Error("Orders are still loading.");
      }

      const subtotal = input.items.reduce(
        (total, item) => total + item.price * item.quantity,
        0,
      );

      const order: Order = {
        id: `ORD-${Date.now()}`,
        createdAt: new Date().toISOString(),
        items: input.items.map((item) => ({ ...item })),
        shippingDetails: { ...input.shippingDetails },
        shippingMethod: input.shippingMethod,
        shippingCost: input.shippingCost,
        subtotal,
        total: subtotal + input.shippingCost,
        status: "processing",
      };

      const updatedOrders = [order, ...ordersRef.current];

      ordersRef.current = updatedOrders;

      await writeQueue.current.catch(() => undefined);
      await saveOrders(updatedOrders);

      dispatch({
        type: "ADD_ORDER",
        order,
      });

      return order;
    },
    [isHydrated],
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: Order["status"]) => {
      dispatch({
        type: "UPDATE_ORDER_STATUS",
        orderId,
        status,
      });
    },
    [],
  );

  const value = useMemo(
    () => ({
      orders: state.orders,
      isHydrated,
      createOrder,
      updateOrderStatus,
    }),
    [state.orders, isHydrated, createOrder, updateOrderStatus],
  );

  return (
    <OrderContext.Provider value={value}>{children}</OrderContext.Provider>
  );
}
