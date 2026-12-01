import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import QuantitySelector from "@/components/QuantitySelector";
import { COLORS } from "@/constants/theme";
import { useCart } from "@/context/cart/CartContext";

export default function CartScreen() {
  const router = useRouter();

  const {
    items,
    cartCount,
    cartSubtotal,
    addToCart,
    decreaseQuantity,
    removeFromCart,
  } = useCart();

  const formattedPrice = (price: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>AEROSTORE</Text>
          <Text style={styles.title}>Your Cart</Text>
        </View>

        <View style={styles.countBadge}>
          <Text style={styles.countText}>{cartCount} ITEMS</Text>
        </View>
      </View>

      {items.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIcon}>
            <Ionicons
              name="bag-handle-outline"
              size={38}
              color={COLORS.accent}
            />
          </View>

          <Text style={styles.emptyTitle}>Your cart is empty</Text>

          <Text style={styles.emptyDescription}>
            Discover something you'll love and add it to your cart.
          </Text>

          <Pressable
            style={styles.shopButton}
            onPress={() => router.push("/discover")}
          >
            <Text style={styles.shopButtonText}>Explore Products</Text>
            <Ionicons
              name="arrow-forward"
              size={17}
              color={COLORS.textOnAccent}
            />
          </Pressable>
        </View>
      ) : (
        <>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <Text style={styles.sectionHeading}>
              YOUR SELECTION ({items.length})
            </Text>

            {items.map((item) => (
              <View key={item.id} style={styles.cartItem}>
                <View style={styles.imageContainer}>
                  <Image
                    source={{ uri: item.image }}
                    style={styles.productImage}
                    resizeMode="contain"
                    accessibilityLabel={item.title}
                  />
                </View>

                <View style={styles.itemDetails}>
                  <Text style={styles.category}>{item.category}</Text>

                  <Text style={styles.productTitle} numberOfLines={2}>
                    {item.title}
                  </Text>

                  <Text style={styles.unitPrice}>
                    {formattedPrice(item.price)} / unit
                  </Text>

                  <View style={styles.itemBottomRow}>
                    <QuantitySelector
                      quantity={item.quantity}
                      min={1}
                      max={10}
                      onQuantityChange={(newQuantity) => {
                        if (newQuantity > item.quantity) {
                          addToCart(item);
                        } else {
                          decreaseQuantity(item.id);
                        }
                      }}
                    />

                    <Text style={styles.itemSubtotal}>
                      {formattedPrice(item.price * item.quantity)}
                    </Text>
                  </View>

                  <Pressable
                    style={styles.removeButton}
                    onPress={() => removeFromCart(item.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${item.title} from cart`}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={13}
                      color={COLORS.textSecondary}
                    />
                    <Text style={styles.removeText}>Remove</Text>
                  </Pressable>
                </View>
              </View>
            ))}

            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>ORDER SUMMARY</Text>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Total Items</Text>
                <Text style={styles.summaryValue}>{cartCount}</Text>
              </View>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.summaryValue}>
                  {formattedPrice(cartSubtotal)}
                </Text>
              </View>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Shipping</Text>
                <Text style={styles.freeShipping}>Calculated at checkout</Text>
              </View>

              <View style={styles.summaryDivider} />

              <View style={styles.summaryRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>
                  {formattedPrice(cartSubtotal)}
                </Text>
              </View>
            </View>

            <Text style={styles.footerNote}>
              Shipping charges are calculated based on your selected delivery
              method.
            </Text>
          </ScrollView>

          <View style={styles.checkoutContainer}>
            <View>
              <Text style={styles.checkoutLabel}>SUBTOTAL</Text>
              <Text style={styles.checkoutPrice}>
                {formattedPrice(cartSubtotal)}
              </Text>
            </View>

            <Pressable
              style={styles.checkoutButton}
              onPress={() => router.push("/checkout")}
              accessibilityRole="button"
            >
              <Text style={styles.checkoutButtonText}>Proceed to Checkout</Text>
              <Ionicons
                name="arrow-forward"
                size={17}
                color={COLORS.textOnAccent}
              />
            </Pressable>
          </View>
        </>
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
    paddingHorizontal: 20,
    paddingVertical: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  eyebrow: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 2,
    color: COLORS.textSecondary,
    marginBottom: 5,
  },
  title: {
    fontSize: 25,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  countBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: COLORS.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  countText: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 30,
  },
  sectionHeading: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  cartItem: {
    flexDirection: "row",
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 11,
    marginBottom: 13,
    gap: 12,
  },
  imageContainer: {
    width: 100,
    height: 115,
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  productImage: {
    width: "90%",
    height: "90%",
  },
  itemDetails: {
    flex: 1,
    justifyContent: "center",
  },
  category: {
    color: COLORS.textSecondary,
    fontSize: 9,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 5,
  },
  productTitle: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 17,
  },
  unitPrice: {
    color: COLORS.textSecondary,
    fontSize: 10,
    marginTop: 5,
  },
  itemBottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
    gap: 5,
  },
  itemSubtotal: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: "800",
  },
  removeButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    alignSelf: "flex-start",
    marginTop: 9,
  },
  removeText: {
    color: COLORS.textSecondary,
    fontSize: 10,
  },
  summaryCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 18,
    marginTop: 12,
  },
  summaryTitle: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: COLORS.textSecondary,
    marginBottom: 18,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
    gap: 10,
  },
  summaryLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  summaryValue: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: "600",
  },
  freeShipping: {
    color: COLORS.textSecondary,
    fontSize: 10,
    textAlign: "right",
  },
  summaryDivider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
    marginVertical: 5,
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
  footerNote: {
    color: COLORS.textSecondary,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 14,
    textAlign: "center",
  },
  checkoutContainer: {
    paddingHorizontal: 20,
    paddingVertical: 13,
    paddingBottom: 10,
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  checkoutLabel: {
    color: COLORS.textSecondary,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
  },
  checkoutPrice: {
    color: COLORS.textPrimary,
    fontSize: 17,
    fontWeight: "800",
    marginTop: 3,
  },
  checkoutButton: {
    flex: 1,
    height: 48,
    backgroundColor: COLORS.accent,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  checkoutButtonText: {
    color: COLORS.textOnAccent,
    fontSize: 12,
    fontWeight: "700",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 35,
  },
  emptyIcon: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: COLORS.card,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  emptyTitle: {
    color: COLORS.textPrimary,
    fontSize: 21,
    fontWeight: "700",
  },
  emptyDescription: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 9,
    marginBottom: 24,
  },
  shopButton: {
    backgroundColor: COLORS.accent,
    borderRadius: 11,
    paddingHorizontal: 20,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  shopButtonText: {
    color: COLORS.textOnAccent,
    fontSize: 12,
    fontWeight: "700",
  },
});
