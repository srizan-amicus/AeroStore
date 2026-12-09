import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import ShippingForm from "@/components/checkout/ShippingForm";
import { COLORS } from "@/constants/theme";
import type { CartItem } from "@/context/cart/cart.types";
import useCart from "@/hooks/useCart";
import useOrders from "@/hooks/useOrders";
import type { CheckoutSubmission } from "@/types/checkout";

export default function CheckoutScreen() {
  const router = useRouter();

  const { items, clearCart, isHydrated } = useCart();
  const { createOrder, isHydrated: ordersHydrated } = useOrders();

  const [submission, setSubmission] = useState<CheckoutSubmission | null>(null);
  const [orderItems, setOrderItems] = useState<CartItem[]>([]);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(price);

  const orderSubtotal = orderItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  const orderTotal = submission ? orderSubtotal + submission.shippingCost : 0;

  function handleShippingSubmit(data: CheckoutSubmission) {
    if (items.length === 0) return;

    setOrderItems([...items]);
    setSubmission(data);
  }

  async function handlePlaceOrder() {
    if (
      !submission ||
      orderItems.length === 0 ||
      isPlacingOrder ||
      !ordersHydrated
    ) {
      return;
    }

    try {
      setIsPlacingOrder(true);

      await createOrder({
        items: orderItems,
        shippingDetails: submission.shippingDetails,
        shippingMethod: submission.shippingMethod,
        shippingCost: submission.shippingCost,
      });

      clearCart();
      setOrderPlaced(true);
    } catch (error) {
      console.error("Failed to place order:", error);

      Alert.alert(
        "Order Failed",
        "We couldn't save your order. Please try again.",
      );
    } finally {
      setIsPlacingOrder(false);
    }
  }

  useEffect(() => {
    if (!orderPlaced) return;

    const timeout = setTimeout(() => {
      router.replace("/(tabs)");
    }, 2500);

    return () => clearTimeout(timeout);
  }, [orderPlaced, router]);

  if (!isHydrated || !ordersHydrated) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.accent} />
          <Text style={styles.loadingText}>Preparing your checkout...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (items.length === 0 && !submission && !orderPlaced) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons name="arrow-back" size={21} color={COLORS.textPrimary} />
          </Pressable>

          <View style={styles.headerTitle}>
            <Text style={styles.brand}>AEROSTORE</Text>
            <Text style={styles.headerSubtitle}>CHECKOUT</Text>
          </View>
        </View>

        <View style={styles.emptyContainer}>
          <Ionicons name="bag-outline" size={48} color={COLORS.textSecondary} />

          <Text style={styles.emptyTitle}>Your cart is empty</Text>

          <Text style={styles.emptyDescription}>
            Add some products to your cart before proceeding to checkout.
          </Text>

          <Pressable
            style={styles.primaryButton}
            onPress={() => router.replace("/(tabs)")}
            accessibilityRole="button"
          >
            <Text style={styles.primaryButtonText}>Continue Shopping</Text>
            <Ionicons
              name="arrow-forward"
              size={18}
              color={COLORS.textOnAccent}
            />
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        {!orderPlaced && (
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons name="arrow-back" size={21} color={COLORS.textPrimary} />
          </Pressable>
        )}

        <View style={styles.headerTitle}>
          <Text style={styles.brand}>AEROSTORE</Text>
          <Text style={styles.headerSubtitle}>
            {orderPlaced ? "ORDER CONFIRMATION" : "CHECKOUT"}
          </Text>
        </View>
      </View>

      {orderPlaced ? (
        <View style={styles.successContainer}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark" size={42} color={COLORS.textOnAccent} />
          </View>

          <Text style={styles.successTitle}>Order Successful!</Text>

          <Text style={styles.successDescription}>
            Thank you for shopping with AeroStore. Your order has been placed
            successfully.
          </Text>

          <View style={styles.successDivider} />

          <View style={styles.redirectContainer}>
            <ActivityIndicator size="small" color={COLORS.accent} />
            <Text style={styles.redirectText}>Redirecting you to Home...</Text>
          </View>
        </View>
      ) : submission ? (
        <ScrollView
          contentContainerStyle={styles.confirmationContainer}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.eyebrow}>FINAL STEP</Text>

          <Text style={styles.heading}>Review Your Order</Text>

          <Text style={styles.subtitle}>
            Please verify your delivery details before placing your order.
          </Text>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryHeading}>DELIVERY ADDRESS</Text>

            <Text style={styles.customerName}>
              {submission.shippingDetails.fullName}
            </Text>

            <Text style={styles.summaryText}>
              {submission.shippingDetails.address}
            </Text>

            <Text style={styles.summaryText}>
              {submission.shippingDetails.city},{" "}
              {submission.shippingDetails.state} -{" "}
              {submission.shippingDetails.pinCode}
            </Text>

            <View style={styles.summaryDivider} />

            <Text style={styles.summaryHeading}>CONTACT INFORMATION</Text>

            <Text style={styles.summaryText}>
              {submission.shippingDetails.email}
            </Text>

            <Text style={styles.summaryText}>
              {submission.shippingDetails.phone}
            </Text>

            <View style={styles.summaryDivider} />

            <Text style={styles.summaryHeading}>
              ORDER ITEMS ({orderItems.length})
            </Text>

            {orderItems.map((item) => (
              <View key={item.id} style={styles.productRow}>
                <Image
                  source={{ uri: item.image }}
                  style={styles.productImage}
                  resizeMode="contain"
                />

                <View style={styles.productDetails}>
                  <Text style={styles.productTitle} numberOfLines={2}>
                    {item.title}
                  </Text>

                  <Text style={styles.productQuantity}>
                    Qty: {item.quantity}
                  </Text>

                  <Text style={styles.productPrice}>
                    {formatPrice(item.price)} each
                  </Text>
                </View>

                <Text style={styles.productTotal}>
                  {formatPrice(item.price * item.quantity)}
                </Text>
              </View>
            ))}

            <View style={styles.summaryDivider} />

            <Text style={styles.summaryHeading}>ORDER SUMMARY</Text>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Products Subtotal</Text>
              <Text style={styles.summaryValue}>
                {formatPrice(orderSubtotal)}
              </Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Shipping Method</Text>
              <Text style={styles.summaryValue}>
                {submission.shippingMethod === "express"
                  ? "Express Delivery"
                  : "Standard Delivery"}
              </Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Shipping Cost</Text>
              <Text style={styles.summaryValue}>
                {submission.shippingCost === 0
                  ? "FREE"
                  : formatPrice(submission.shippingCost)}
              </Text>
            </View>

            <View style={styles.summaryDivider} />

            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Order Total</Text>
              <Text style={styles.totalValue}>{formatPrice(orderTotal)}</Text>
            </View>
          </View>

          <Pressable
            style={[
              styles.primaryButton,
              isPlacingOrder && styles.disabledButton,
            ]}
            onPress={handlePlaceOrder}
            disabled={isPlacingOrder}
            accessibilityRole="button"
          >
            {isPlacingOrder ? (
              <ActivityIndicator size="small" color={COLORS.textOnAccent} />
            ) : (
              <>
                <Text style={styles.primaryButtonText}>Order Now</Text>
                <Ionicons
                  name="arrow-forward"
                  size={18}
                  color={COLORS.textOnAccent}
                />
              </>
            )}
          </Pressable>

          <Pressable
            style={styles.secondaryButton}
            onPress={() => setSubmission(null)}
            disabled={isPlacingOrder}
            accessibilityRole="button"
          >
            <Text style={styles.secondaryButtonText}>
              Edit Shipping Details
            </Text>
          </Pressable>
        </ScrollView>
      ) : (
        <View style={styles.formContainer}>
          <ShippingForm onSubmit={handleShippingSubmit} />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    height: 62,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  backButton: {
    position: "absolute",
    left: 20,
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    alignItems: "center",
  },
  brand: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 2.5,
  },
  headerSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 9,
    fontWeight: "600",
    letterSpacing: 2,
    marginTop: 3,
  },
  formContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 35,
  },
  emptyTitle: {
    color: COLORS.textPrimary,
    fontSize: 22,
    fontWeight: "800",
    marginTop: 20,
  },
  emptyDescription: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 10,
    marginBottom: 25,
  },
  confirmationContainer: {
    flexGrow: 1,
    padding: 22,
    paddingTop: 28,
    paddingBottom: 35,
  },
  eyebrow: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
  },
  heading: {
    color: COLORS.textPrimary,
    fontSize: 26,
    fontWeight: "700",
    marginTop: 8,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 24,
  },
  summaryCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 20,
  },
  summaryHeading: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 14,
  },
  customerName: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 7,
  },
  summaryText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 20,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
    marginVertical: 17,
  },
  productRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 18,
  },
  productImage: {
    width: 58,
    height: 65,
    borderRadius: 9,
    backgroundColor: COLORS.surface,
  },
  productDetails: {
    flex: 1,
    gap: 4,
  },
  productTitle: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 17,
  },
  productQuantity: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  productPrice: {
    color: COLORS.textSecondary,
    fontSize: 10,
  },
  productTotal: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: "700",
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
    gap: 12,
  },
  summaryLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  summaryValue: {
    flexShrink: 1,
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: "600",
    textAlign: "right",
  },
  totalLabel: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: "700",
  },
  totalValue: {
    color: COLORS.textPrimary,
    fontSize: 17,
    fontWeight: "800",
  },
  primaryButton: {
    minHeight: 54,
    backgroundColor: COLORS.accent,
    borderRadius: 12,
    marginTop: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  primaryButtonText: {
    color: COLORS.textOnAccent,
    fontSize: 14,
    fontWeight: "700",
  },
  disabledButton: {
    opacity: 0.65,
  },
  secondaryButton: {
    padding: 16,
    alignItems: "center",
    marginTop: 5,
  },
  secondaryButtonText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: "600",
  },
  successContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 35,
  },
  successIcon: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: COLORS.accent,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 25,
  },
  successTitle: {
    color: COLORS.textPrimary,
    fontSize: 25,
    fontWeight: "800",
    textAlign: "center",
  },
  successDescription: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 12,
  },
  successDivider: {
    width: 55,
    height: 2,
    backgroundColor: COLORS.borderSubtle,
    marginVertical: 28,
  },
  redirectContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  redirectText: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
});
