import { memo, useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Card } from "@/components/ui";
import { COLORS } from "@/constants/theme";
import useCart from "@/hooks/useCart";
import type { Product } from "@/types/product";

interface ProductCardProps {
  product: Product;
}

const cardBackground = COLORS.card ?? COLORS.surface;

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function ProductCard({ product }: ProductCardProps) {
  const { items, addToCart, decreaseQuantity } = useCart();

  const cartItem = items.find((item) => item.id === product.id);
  const quantity = cartItem?.quantity ?? 0;

  const scale = useRef(new Animated.Value(0.8)).current;
  const messageOpacity = useRef(new Animated.Value(0)).current;
  const messageTranslateY = useRef(new Animated.Value(-8)).current;

  const [feedback, setFeedback] = useState("");

  const totalPrice = product.price * (quantity || 1);
  const displayPrice = currencyFormatter.format(totalPrice);

  const showQuantityControls = useCallback(() => {
    scale.setValue(0.8);

    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      friction: 6,
    }).start();
  }, [scale]);

  const showFeedback = useCallback(
    (message: string) => {
      setFeedback(message);

      messageOpacity.stopAnimation();
      messageTranslateY.stopAnimation();

      messageOpacity.setValue(0);
      messageTranslateY.setValue(-8);

      Animated.sequence([
        Animated.parallel([
          Animated.timing(messageOpacity, {
            toValue: 1,
            duration: 180,
            useNativeDriver: true,
          }),
          Animated.timing(messageTranslateY, {
            toValue: 0,
            duration: 180,
            useNativeDriver: true,
          }),
        ]),
        Animated.delay(900),
        Animated.timing(messageOpacity, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    },
    [messageOpacity, messageTranslateY],
  );

  useEffect(() => {
    return () => {
      messageOpacity.stopAnimation();
      messageTranslateY.stopAnimation();
    };
  }, [messageOpacity, messageTranslateY]);

  const handleAdd = useCallback(() => {
    addToCart(product);
    showQuantityControls();
    showFeedback("Item added");
  }, [addToCart, product, showQuantityControls, showFeedback]);

  const handleIncrease = useCallback(() => {
    if (quantity >= 10) return;

    addToCart(product);
    showFeedback("Item added");
  }, [quantity, addToCart, product, showFeedback]);

  const handleDecrease = useCallback(() => {
    if (quantity <= 0) return;

    decreaseQuantity(product.id);
    showFeedback("Item removed");
  }, [quantity, decreaseQuantity, product.id, showFeedback]);

  return (
    <Card variant="default" padding="none" style={styles.card}>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: product.image }}
          style={styles.productImage}
          resizeMode="contain"
          accessibilityLabel={product.title}
        />

        <Animated.View
          pointerEvents="none"
          style={[
            styles.feedbackMessage,
            {
              opacity: messageOpacity,
              transform: [{ translateY: messageTranslateY }],
            },
          ]}
        >
          <Text style={styles.feedbackText}>{feedback}</Text>
        </Animated.View>

        {quantity === 0 ? (
          <Pressable
            onPress={handleAdd}
            style={styles.addButton}
            accessibilityRole="button"
            accessibilityLabel={`Add ${product.title}`}
          >
            <Text style={styles.addButtonText}>+</Text>
          </Pressable>
        ) : (
          <Animated.View
            style={[styles.quantityControls, { transform: [{ scale }] }]}
          >
            <Pressable
              onPress={handleDecrease}
              style={styles.quantityButton}
              accessibilityRole="button"
              accessibilityLabel="Decrease quantity"
            >
              <Text style={styles.controlText}>−</Text>
            </Pressable>

            <Text style={styles.quantity} accessibilityLiveRegion="polite">
              {quantity}
            </Text>

            <Pressable
              onPress={handleIncrease}
              style={styles.quantityButton}
              disabled={quantity >= 10}
              accessibilityRole="button"
              accessibilityLabel="Increase quantity"
            >
              <Text
                style={[
                  styles.controlText,
                  quantity >= 10 && styles.disabledText,
                ]}
              >
                +
              </Text>
            </Pressable>
          </Animated.View>
        )}
      </View>

      <View style={styles.details}>
        <View style={styles.titleRatingRow}>
          <Text style={styles.title} numberOfLines={2}>
            {product.title}
          </Text>

          <View style={styles.ratingContainer}>
            <Text style={styles.star}>★</Text>
            <Text style={styles.rating}>{product.rating.toFixed(1)}</Text>
          </View>
        </View>

        <View style={styles.actionRow}>
          <Text style={styles.price} numberOfLines={1}>
            {displayPrice}
          </Text>
        </View>
      </View>
    </Card>
  );
}

export default memo(ProductCard);

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: cardBackground,
    borderColor: COLORS.borderSubtle,
  },

  imageContainer: {
    height: 150,
    width: "100%",
    position: "relative",
    backgroundColor: COLORS.surface,
    justifyContent: "center",
    alignItems: "center",
  },

  productImage: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },

  feedbackMessage: {
    position: "absolute",
    top: 9,
    alignSelf: "center",
    backgroundColor: COLORS.accent,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    zIndex: 2,
    elevation: 4,
  },

  feedbackText: {
    color: COLORS.textOnAccent,
    fontSize: 10,
    fontWeight: "700",
  },

  addButton: {
    position: "absolute",
    right: 7,
    bottom: 9,
    width: 25,
    height: 25,
    borderRadius: 10,
    backgroundColor: COLORS.accent,
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
  },

  addButtonText: {
    fontSize: 25,
    lineHeight: 20,
    fontWeight: "500",
    color: COLORS.textOnAccent,
  },

  quantityControls: {
    position: "absolute",
    left: 8,
    right: 8,
    bottom: 4,
    height: 23,
    borderRadius: 9,
    backgroundColor: COLORS.accent,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    elevation: 3,
  },

  quantityButton: {
    width: 40,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
  },

  controlText: {
    fontSize: 21,
    fontWeight: "600",
    color: COLORS.textOnAccent,
  },

  quantity: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.textOnAccent,
    textAlign: "center",
  },

  disabledText: {
    opacity: 0.4,
  },

  details: {
    padding: 10,
  },

  titleRatingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },

  title: {
    flex: 1,
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.textPrimary,
    minHeight: 36,
  },

  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },

  star: {
    color: COLORS.accent,
    fontSize: 13,
  },

  rating: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },

  actionRow: {
    marginTop: 8,
  },

  price: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },
});
