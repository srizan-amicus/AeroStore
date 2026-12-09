import { fireEvent, render } from "@testing-library/react-native";

import ProductCard from "@/components/ProductCard";
import useCart from "@/hooks/useCart";
import type { Product } from "@/types/product";

jest.mock("@/hooks/useCart", () => ({
  __esModule: true,
  default: jest.fn(),
}));

const mockUseCart = useCart as jest.MockedFunction<typeof useCart>;

const mockAddToCart = jest.fn();
const mockDecreaseQuantity = jest.fn();
const mockRemoveFromCart = jest.fn();
const mockClearCart = jest.fn();

const product: Product = {
  id: "1",
  title: "Studio Headphones",
  category: "Electronics",
  price: 120,
  rating: 4.5,
  image: "https://example.com/headphones.jpg",
};

function createMockCart(
  items: ReturnType<typeof useCart>["items"] = [],
): ReturnType<typeof useCart> {
  return {
    items,
    cartCount: items.reduce((total, item) => total + item.quantity, 0),
    cartSubtotal: items.reduce(
      (total, item) => total + item.price * item.quantity,
      0,
    ),
    isHydrated: true,
    addToCart: mockAddToCart,
    decreaseQuantity: mockDecreaseQuantity,
    removeFromCart: mockRemoveFromCart,
    clearCart: mockClearCart,
  };
}

describe("ProductCard", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseCart.mockReturnValue(createMockCart());
  });

  test("renders the product title", async () => {
    const { getByText } = await render(<ProductCard product={product} />);

    expect(getByText("Studio Headphones")).toBeTruthy();
  });

  test("renders the product price", async () => {
    const { getByText } = await render(<ProductCard product={product} />);

    expect(getByText("$120")).toBeTruthy();
  });

  test("renders the product rating", async () => {
    const { getByText } = await render(<ProductCard product={product} />);

    expect(getByText("4.5")).toBeTruthy();
  });

  test("shows the add button when product is not in cart", async () => {
    const { getByRole } = await render(<ProductCard product={product} />);

    expect(getByRole("button", { name: "Add Studio Headphones" })).toBeTruthy();
  });

  test("calls addToCart when add button is pressed", async () => {
    const { getByRole } = await render(<ProductCard product={product} />);

    await fireEvent.press(
      getByRole("button", { name: "Add Studio Headphones" }),
    );

    expect(mockAddToCart).toHaveBeenCalledWith(product);
    expect(mockAddToCart).toHaveBeenCalledTimes(1);
  });

  test("shows quantity controls when product is already in cart", async () => {
    mockUseCart.mockReturnValue(createMockCart([{ ...product, quantity: 2 }]));

    const { getByText, getByRole } = await render(
      <ProductCard product={product} />,
    );

    expect(getByText("2")).toBeTruthy();
    expect(getByRole("button", { name: "Increase quantity" })).toBeTruthy();
    expect(getByRole("button", { name: "Decrease quantity" })).toBeTruthy();
  });

  test("calls addToCart when increase button is pressed", async () => {
    mockUseCart.mockReturnValue(createMockCart([{ ...product, quantity: 2 }]));

    const { getByRole } = await render(<ProductCard product={product} />);

    await fireEvent.press(getByRole("button", { name: "Increase quantity" }));

    expect(mockAddToCart).toHaveBeenCalledWith(product);
  });

  test("calls decreaseQuantity with product ID when decrease button is pressed", async () => {
    mockUseCart.mockReturnValue(createMockCart([{ ...product, quantity: 2 }]));

    const { getByRole } = await render(<ProductCard product={product} />);

    await fireEvent.press(getByRole("button", { name: "Decrease quantity" }));

    expect(mockDecreaseQuantity).toHaveBeenCalledWith(product.id);
  });

  test("does not increase quantity beyond 10", async () => {
    mockUseCart.mockReturnValue(createMockCart([{ ...product, quantity: 10 }]));

    const { getByRole } = await render(<ProductCard product={product} />);

    await fireEvent.press(getByRole("button", { name: "Increase quantity" }));

    expect(mockAddToCart).not.toHaveBeenCalled();
  });
});
