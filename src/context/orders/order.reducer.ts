import type { Order } from "./order.types";

export interface OrderState {
  orders: Order[];
}

export type OrderAction =
  | { type: "HYDRATE_ORDERS"; orders: Order[] }
  | { type: "ADD_ORDER"; order: Order }
  | { type: "UPDATE_ORDER_STATUS"; orderId: string; status: Order["status"] };

export const initialOrderState: OrderState = {
  orders: [],
};

export function orderReducer(
  state: OrderState,
  action: OrderAction,
): OrderState {
  switch (action.type) {
    case "HYDRATE_ORDERS":
      return { orders: action.orders };

    case "ADD_ORDER":
      return {
        orders: [action.order, ...state.orders],
      };

    case "UPDATE_ORDER_STATUS":
      return {
        orders: state.orders.map((order) =>
          order.id === action.orderId
            ? { ...order, status: action.status }
            : order,
        ),
      };

    default:
      return state;
  }
}
