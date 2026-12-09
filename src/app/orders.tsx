import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import OrderCard from "@/components/orders/OrderCard";
import { COLORS } from "@/constants/theme";
import type { Order, OrderStatus } from "@/context/orders/order.types";
import useCart from "@/hooks/useCart";
import useOrders from "@/hooks/useOrders";

type StatusFilter = "all" | OrderStatus;

const FILTERS: { label: string; value: StatusFilter }[] = [
  { label: "All", value: "all" },
  { label: "Processing", value: "processing" },
  { label: "Shipped", value: "shipped" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
];

export default function OrdersScreen() {
  const router = useRouter();
  const { orders, isHydrated } = useOrders();
  const { addToCart } = useCart();

  const [activeFilter, setActiveFilter] = useState<StatusFilter>("all");

  const filteredOrders = useMemo(() => {
    if (activeFilter === "all") {
      return orders;
    }

    return orders.filter((order) => order.status === activeFilter);
  }, [orders, activeFilter]);

  function handleReorder(order: Order) {
    order.items.forEach((item) => {
      for (let index = 0; index < item.quantity; index += 1) {
        addToCart(item);
      }
    });

    router.push("/(tabs)/cart");
  }

  function renderEmptyState() {
    const hasOrders = orders.length > 0;

    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIcon}>
          <Ionicons
            name={hasOrders ? "filter-outline" : "receipt-outline"}
            size={32}
            color={COLORS.textSecondary}
          />
        </View>

        <Text style={styles.emptyTitle}>
          {hasOrders ? "No matching orders" : "No orders yet"}
        </Text>

        <Text style={styles.emptyDescription}>
          {hasOrders
            ? "There are no orders with this status."
            : "Your completed purchases will appear here."}
        </Text>

        {!hasOrders && (
          <Pressable
            style={styles.shopButton}
            onPress={() => router.replace("/(tabs)")}
          >
            <Text style={styles.shopButtonText}>Start Shopping</Text>
          </Pressable>
        )}
      </View>
    );
  }

  if (!isHydrated) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading your orders...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={21} color={COLORS.textPrimary} />
        </Pressable>

        <View style={styles.headerTextContainer}>
          <Text style={styles.title}>My Orders</Text>
          <Text style={styles.subtitle}>
            {orders.length} {orders.length === 1 ? "order" : "orders"}
          </Text>
        </View>
      </View>

      <FlatList
        data={filteredOrders}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <OrderCard order={item} onReorder={handleReorder} />
        )}
        ListHeaderComponent={
          <View style={styles.filtersContainer}>
            <FlatList
              horizontal
              data={FILTERS}
              keyExtractor={(item) => item.value}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filtersContent}
              renderItem={({ item }) => {
                const isActive = activeFilter === item.value;

                return (
                  <Pressable
                    onPress={() => setActiveFilter(item.value)}
                    style={[
                      styles.filterChip,
                      isActive && styles.activeFilterChip,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        isActive && styles.activeFilterText,
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              }}
            />
          </View>
        }
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={[
          styles.listContent,
          filteredOrders.length === 0 && styles.emptyListContent,
        ]}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 14,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTextContainer: {
    gap: 3,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 22,
    fontWeight: "700",
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
    gap: 14,
    flexGrow: 1,
  },
  filtersContainer: {
    marginHorizontal: -20,
    marginBottom: 2,
  },
  filtersContent: {
    paddingHorizontal: 20,
    gap: 9,
  },
  filterChip: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  activeFilterChip: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  filterText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: "600",
  },
  activeFilterText: {
    color: COLORS.textOnAccent,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 70,
  },
  emptyIcon: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: COLORS.card,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  emptyTitle: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: "700",
  },
  emptyDescription: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
    marginTop: 8,
  },
  shopButton: {
    backgroundColor: COLORS.accent,
    borderRadius: 12,
    paddingHorizontal: 22,
    paddingVertical: 13,
    marginTop: 22,
  },
  shopButtonText: {
    color: COLORS.textOnAccent,
    fontSize: 13,
    fontWeight: "700",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
});
