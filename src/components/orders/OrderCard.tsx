import { Ionicons } from "@expo/vector-icons";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { COLORS } from "@/constants/theme";
import type { Order, OrderStatus } from "@/context/orders/order.types";

interface OrderCardProps {
  order: Order;
  onReorder: (order: Order) => void;
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export default function OrderCard({ order, onReorder }: OrderCardProps) {
  const visibleItems = order.items.slice(0, 2);
  const remainingItems = order.items.length - visibleItems.length;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.orderId}>{order.id}</Text>
          <Text style={styles.date}>{formatDate(order.createdAt)}</Text>
        </View>

        <View style={styles.statusBadge}>
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>{STATUS_LABELS[order.status]}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      {visibleItems.map((item) => (
        <View key={item.id} style={styles.productRow}>
          <Image source={{ uri: item.image }} style={styles.productImage} />

          <View style={styles.productInfo}>
            <Text style={styles.productTitle} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.productQuantity}>Qty: {item.quantity}</Text>
          </View>

          <Text style={styles.productPrice}>
            {currencyFormatter.format(item.price * item.quantity)}
          </Text>
        </View>
      ))}

      {remainingItems > 0 && (
        <Text style={styles.moreItems}>
          + {remainingItems} more {remainingItems === 1 ? "item" : "items"}
        </Text>
      )}

      <View style={styles.divider} />

      <View style={styles.footer}>
        <View>
          <Text style={styles.totalLabel}>Order Total</Text>
          <Text style={styles.total}>
            {currencyFormatter.format(order.total)}
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.reorderButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => onReorder(order)}
        >
          <Ionicons
            name="refresh-outline"
            size={16}
            color={COLORS.textOnAccent}
          />
          <Text style={styles.reorderText}>Reorder</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 16,
    gap: 14,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  orderId: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: "700",
  },
  date: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 5,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.accent,
  },
  statusText: {
    color: COLORS.textPill,
    fontSize: 11,
    fontWeight: "600",
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
  },
  productRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  productImage: {
    width: 52,
    height: 52,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
  },
  productInfo: {
    flex: 1,
    gap: 5,
  },
  productTitle: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: "600",
  },
  productQuantity: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  productPrice: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: "600",
  },
  moreItems: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  total: {
    color: COLORS.textPrimary,
    fontSize: 17,
    fontWeight: "700",
    marginTop: 4,
  },
  reorderButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  reorderText: {
    color: COLORS.textOnAccent,
    fontSize: 12,
    fontWeight: "700",
  },
  buttonPressed: {
    opacity: 0.75,
  },
});
