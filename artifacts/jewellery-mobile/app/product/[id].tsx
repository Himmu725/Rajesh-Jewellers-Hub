import { useGetProduct, useAddToCart, useGetCart } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { useAuth } from "@/lib/auth";

const { width } = Dimensions.get("window");
const IMAGE_HEIGHT = width * 1.1;

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const { data: product, isLoading } = useGetProduct(Number(id));

  const { data: cart } = useGetCart({ query: { enabled: !!token, retry: false } });
  const cartItems = (cart as unknown as Array<{ productId: number; quantity: number }>) ?? [];
  const inCart = cartItems.some((c) => c.productId === Number(id));

  const { mutate: addToCart, isPending } = useAddToCart({
    mutation: {
      onSuccess: () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
      },
      onError: () => {
        Alert.alert("Sign in required", "Please sign in to add items to your cart", [
          { text: "Cancel", style: "cancel" },
          { text: "Sign In", onPress: () => router.push("/(auth)/login") },
        ]);
      },
    },
  });

  const handleAddToCart = () => {
    if (!token) {
      Alert.alert("Sign in required", "Please sign in to add items to your cart", [
        { text: "Cancel", style: "cancel" },
        { text: "Sign In", onPress: () => router.push("/(auth)/login") },
      ]);
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    addToCart({ data: { productId: Number(id), quantity: qty } });
  };

  if (isLoading) {
    return (
      <View style={[styles.loading, { paddingTop: topPadding }]}>
        <Pressable onPress={() => router.back()} style={[styles.backBtn, { top: topPadding + 8 }]}>
          <Feather name="arrow-left" size={20} color={Colors.text} />
        </Pressable>
        <ActivityIndicator color={Colors.gold} size="large" />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={[styles.loading, { paddingTop: topPadding }]}>
        <Pressable onPress={() => router.back()} style={[styles.backBtn, { top: topPadding + 8 }]}>
          <Feather name="arrow-left" size={20} color={Colors.text} />
        </Pressable>
        <Feather name="alert-circle" size={40} color={Colors.textMuted} />
        <Text style={styles.errorText}>Product not found</Text>
      </View>
    );
  }

  const isOutOfStock = (product.stock ?? 0) === 0;

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: bottomPadding + 110 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Image */}
        <View style={styles.imageContainer}>
          <Image
            source={{
              uri: product.imageUrl || "https://placehold.co/800x900/1E1C16/C9A84C?text=Jewel",
            }}
            style={[styles.heroImage, { height: IMAGE_HEIGHT }]}
            resizeMode="cover"
          />
          <LinearGradient
            colors={["rgba(12,12,12,0.6)", "transparent", "rgba(12,12,12,0.9)"]}
            style={StyleSheet.absoluteFill}
          />
          {/* Back button */}
          <Pressable
            onPress={() => router.back()}
            style={[styles.backBtn, { top: topPadding + 8 }]}
          >
            <Feather name="arrow-left" size={20} color={Colors.text} />
          </Pressable>
          {/* Cart button */}
          <Pressable
            onPress={() => router.push("/(tabs)/cart")}
            style={[styles.cartBtn, { top: topPadding + 8 }]}
          >
            <Feather name="shopping-cart" size={20} color={Colors.text} />
            {inCart && <View style={styles.cartDot} />}
          </Pressable>
          {/* Category badge */}
          <View style={styles.categoryBadgeContainer}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{product.category?.toUpperCase()}</Text>
            </View>
          </View>
        </View>

        {/* Product Info */}
        <View style={styles.infoSection}>
          <View style={styles.nameRow}>
            <Text style={styles.productName}>{product.name}</Text>
            {!isOutOfStock && (
              <View style={styles.inStockBadge}>
                <Text style={styles.inStockText}>In Stock</Text>
              </View>
            )}
          </View>

          <Text style={styles.price}>₹{product.price.toLocaleString("en-IN")}</Text>

          <View style={styles.divider} />

          <Text style={styles.descLabel}>DESCRIPTION</Text>
          <Text style={styles.description}>{product.description}</Text>

          <View style={styles.divider} />

          {/* Quantity */}
          {!isOutOfStock && (
            <View style={styles.qtySection}>
              <Text style={styles.qtyLabel}>QUANTITY</Text>
              <View style={styles.qtyRow}>
                <Pressable
                  onPress={() => {
                    if (qty > 1) {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setQty(qty - 1);
                    }
                  }}
                  style={[styles.qtyBtn, qty <= 1 && styles.qtyBtnDisabled]}
                  hitSlop={6}
                  disabled={qty <= 1}
                >
                  <Feather name="minus" size={16} color={qty <= 1 ? Colors.textMuted : Colors.gold} />
                </Pressable>
                <Text style={styles.qtyText}>{qty}</Text>
                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setQty(qty + 1);
                  }}
                  style={styles.qtyBtn}
                  hitSlop={6}
                >
                  <Feather name="plus" size={16} color={Colors.gold} />
                </Pressable>
              </View>
            </View>
          )}

          {/* Details */}
          <View style={styles.detailsCard}>
            <View style={styles.detailRow}>
              <Feather name="tag" size={14} color={Colors.gold} />
              <Text style={styles.detailLabel}>Category</Text>
              <Text style={styles.detailValue}>{product.category}</Text>
            </View>
            <View style={styles.detailDivider} />
            <View style={styles.detailRow}>
              <Feather name="package" size={14} color={Colors.gold} />
              <Text style={styles.detailLabel}>Available</Text>
              <Text style={styles.detailValue}>{product.stock ?? 0} pieces</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Add to Cart Bar */}
      <View
        style={[
          styles.bottomBar,
          { paddingBottom: bottomPadding + 16 },
        ]}
      >
        <View style={styles.bottomPriceBlock}>
          <Text style={styles.bottomPriceLabel}>Total</Text>
          <Text style={styles.bottomPrice}>
            ₹{(product.price * qty).toLocaleString("en-IN")}
          </Text>
        </View>
        <Pressable
          style={({ pressed }) => [
            styles.addBtn,
            pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
            (isPending || isOutOfStock) && { opacity: 0.6 },
            added && { backgroundColor: Colors.success },
          ]}
          onPress={handleAddToCart}
          disabled={isPending || isOutOfStock}
        >
          {isPending ? (
            <ActivityIndicator color={Colors.background} size="small" />
          ) : (
            <>
              <Feather
                name={added ? "check" : "shopping-bag"}
                size={18}
                color={Colors.background}
              />
              <Text style={styles.addBtnText}>
                {isOutOfStock ? "Out of Stock" : added ? "Added!" : "Add to Cart"}
              </Text>
            </>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loading: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  imageContainer: {
    position: "relative",
  },
  heroImage: {
    width: "100%",
  },
  backBtn: {
    position: "absolute",
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(12,12,12,0.7)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  cartBtn: {
    position: "absolute",
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(12,12,12,0.7)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  cartDot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.gold,
  },
  categoryBadgeContainer: {
    position: "absolute",
    bottom: 20,
    left: 20,
  },
  categoryBadge: {
    backgroundColor: Colors.gold,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  categoryBadgeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    letterSpacing: 2,
    color: Colors.background,
  },
  infoSection: {
    padding: 24,
    gap: 16,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  productName: {
    flex: 1,
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    color: Colors.text,
    lineHeight: 32,
  },
  inStockBadge: {
    backgroundColor: "rgba(92, 191, 122, 0.15)",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginTop: 4,
  },
  inStockText: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    color: Colors.success,
  },
  price: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: Colors.gold,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.cardBorder,
  },
  descLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 10,
    letterSpacing: 2,
    color: Colors.textMuted,
  },
  description: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: Colors.textSecondary,
    lineHeight: 24,
  },
  qtySection: {
    gap: 12,
  },
  qtyLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 10,
    letterSpacing: 2,
    color: Colors.textMuted,
  },
  qtyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
  },
  qtyBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyBtnDisabled: {
    opacity: 0.5,
  },
  qtyText: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: Colors.text,
    minWidth: 28,
    textAlign: "center",
  },
  detailsCard: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    borderRadius: 14,
    overflow: "hidden",
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  detailDivider: {
    height: 1,
    backgroundColor: Colors.cardBorder,
    marginHorizontal: 16,
  },
  detailLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
    flex: 1,
  },
  detailValue: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: Colors.text,
  },
  errorText: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    color: Colors.textSecondary,
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.cardBorder,
    paddingHorizontal: 24,
    paddingTop: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  bottomPriceBlock: {
    gap: 2,
  },
  bottomPriceLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
  },
  bottomPrice: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: Colors.text,
  },
  addBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: Colors.gold,
    borderRadius: 14,
    paddingVertical: 16,
  },
  addBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: Colors.background,
  },
});
