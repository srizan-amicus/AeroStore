import { Stack } from "expo-router";

import { COLORS } from "@/constants/theme";
import { CartProvider } from "@/context/cart/CartContext";

export default function RootLayout() {
  return (
    <CartProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: COLORS.background,
          },
        }}
      />
    </CartProvider>
  );
}
