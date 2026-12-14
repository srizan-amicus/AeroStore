import { Stack } from "expo-router";

import ErrorBoundary from "@/components/ui/ErrorBoundary";
import { COLORS } from "@/constants/theme";
import { AuthProvider } from "@/context/auth/AuthContext";
import { CartProvider } from "@/context/cart/CartContext";
import { OrderProvider } from "@/context/orders/OrderContext";
import useAuth from "@/hooks/useAuth";

function RootNavigator() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: COLORS.background,
        },
      }}
    >
      <Stack.Protected guard={!isAuthenticated}>
        <Stack.Screen name="login" />
      </Stack.Protected>

      <Stack.Protected guard={isAuthenticated}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="checkout" />
        <Stack.Screen name="orders" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <CartProvider>
          <OrderProvider>
            <RootNavigator />
          </OrderProvider>
        </CartProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
