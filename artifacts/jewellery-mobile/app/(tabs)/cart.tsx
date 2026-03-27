import {
  useGetCart,
  useAddToCart,
  useUpdateCartItem,
  useRemoveFromCart,
  usePlaceOrder,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { useAuth } from "@/lib/auth";

type CartItem = {
  id: number;
  productId: number;
  quantity: number;
  product?: {
    id: number;
    name: string;
    price: number;
    imageUrl?: string;
    category?: string;
  };
};

function CartItemRow({ item, onRemove, onQtyChange }: {
  item: CartItem;
  onRemove: () => void;
  onQtyChange: (qty: number) => void;
}) {
  const product = item.product;
  return (
    <View style={styles.cartItem}>
      <Image
        source={{
          uri: product?.imageUrl || "https://placehold.co/200x200/1E1C16/C9A84C?text=Jewel",
        }}
        style={styles.cartItemImage}
        resizeMode="cover"
      />
      <View style={styles.cartItemInfo}>
        <Text style={styles.cartItemCategory}>{product?.category}</Text>
        <Text style={styles.cartItemName} numberOfLines={2}>
          {product?.name ?? "Item"}
        </Text>
        <Text style={styles.cartItemPrice}>
          ₹{((product?.price ?? 0) * item.quantity).toLocaleString("en-IN")}
        </Text>
        <View style={styles.qtyRow}>
          <Pressable
            style={styles.qtyBtn}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              if (item.quantity <= 1) {
                onRemove();
              } else {
                onQtyChange(item.quantity - 1);
              }
            }}
            hitSlop={6}
          >
            <Feather
              name={item.quantity <= 1 ? "trash-2" : "minus"}
              size={14}
              color={item.quantity <= 1 ? Colors.error : Colors.gold}
            />
          </Pressable>
          <Text style={styles.qtyText}>{item.quantity}</Text>
          <Pressable
            style={styles.qtyBtn}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onQtyChange(item.quantity + 1);
            }}
            hitSlop={6}
          >
            <Feather name="plus" size={14} color={Colors.gold} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [orderPlaced, setOrderPlaced] = useState(false);
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const { data: cart, isLoading } = useGetCart({
    query: { enabled: !!token, retry: false },
  });

  const { mutate: updateItem } = useUpdateCartItem({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/cart"] }),
    },
  });

  const { mutate: removeItem } = useRemoveFromCart({
    mutation: {
      onSuccess: () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      },
    },
  });

  const { mutate: placeOrder, isPending: isOrdering } = usePlaceOrder({
    mutation: {
      onSuccess: () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        queryClient.invalidateQueries();
        setOrderPlaced(true);
      },
      onError: () => {
        Alert.alert("Error", "Could not place order. Please try again.");
      },
    },
  });

  if (!token) {
    return (
      <View style={[styles.container, styles.centered, { paddingTop: topPadding }]}>
        <Feather name="shopping-cart" size={48} color={Colors.textMuted} />
        <Text style={styles.guestTitle}>Your cart is empty</Text>
        <Text style={styles.guestText}>Sign in to start shopping</Text>
        <Pressable
          style={({ pressed }) => [styles.signInBtn, pressed && { opacity: 0.85 }]}
          onPress={() => router.push("/(auth)/login")}
        >
          <Text style={styles.signInBtnText}>Sign In</Text>
        </Pressable>
      </View>
    );
  }

  if (orderPlaced) {
    return (
      <View style={[styles.container, styles.centered, { paddingTop: topPadding }]}>
        <View style={styles.successCircle}>
          <Feather name="check" size={40} color={Colors.background} />
        </View>
        <Text style={styles.successTitle}>Order Placed!</Text>
        <Text style={styles.successText}>Your jewellery is on its way</Text>
        <Pressable
          style={({ pressed }) => [styles.signInBtn, pressed && { opacity: 0.85 }]}
          onPress={() => {
            setOrderPlaced(false);
            router.push("/(tabs)/profile");
          }}
        >
          <Text style={styles.signInBtnText}>View Orders</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.continueBtn, pressed && { opacity: 0.7 }]}
          onPress={() => { setOrderPlaced(false); router.push("/(tabs)/shop"); }}
        >
          <Text style={styles.continueBtnText}>Continue Shopping</Text>
        </Pressable>
      </View>
    );
  }

  const items: CartItem[] = (cart as unknown as CartItem[]) ?? [];
  const total = items.reduce((sum, item) => sum + (item.product?.price ?? 0) * item.quantity, 0);

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Cart</Text>
        {items.length > 0 && (
          <Text style={styles.headerCount}>{items.length} {items.length === 1 ? "item" : "items"}</Text>
        )}
      </View>

      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={Colors.gold} size="large" />
        </View>
      ) : items.length === 0 ? (
        <View style={styles.centered}>
          <Feather name="shopping-cart" size={48} color={Colors.textMuted} />
          <Text style={styles.guestTitle}>Your cart is empty</Text>
          <Text style={styles.guestText}>Add some pieces to get started</Text>
          <Pressable
            style={({ pressed }) => [styles.signInBtn, pressed && { opacity: 0.85 }]}
            onPress={() => router.push("/(tabs)/shop")}
          >
            <Text style={styles.signInBtnText}>Browse Collection</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <FlatList
            data={items}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={[
              styles.listContent,
              { paddingBottom: Platform.OS === "web" ? 84 + 34 + 120 : 140 },
            ]}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <CartItemRow
                item={item}
                onRemove={() => removeItem({ id: item.id })}
                onQtyChange={(qty) => updateItem({ id: item.id, data: { quantity: qty } })}
              />
            )}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />

          <View
            style={[
              styles.checkoutBar,
              { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 16 },
            ]}
          >
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalAmount}>₹{total.toLocaleString("en-IN")}</Text>
            </View>
            <Pressable
              style={({ pressed }) => [
                styles.checkoutBtn,
                pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
                isOrdering && { opacity: 0.7 },
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                placeOrder({ data: { items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })) } });
              }}
              disabled={isOrdering}
            >
              {isOrdering ? (
                <ActivityIndicator color={Colors.background} size="small" />
              ) : (
                <>
                  <Text style={styles.checkoutBtnText}>Place Order</Text>
                  <Feather name="arrow-right" size={18} color={Colors.background} />
                </>
              )}
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 32,
  },
  header: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  headerTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    color: Colors.text,
  },
  headerCount: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textMuted,
  },
  listContent: {
    paddingHorizontal: 24,
  },
  cartItem: {
    flexDirection: "row",
    gap: 14,
    alignItems: "center",
  },
  cartItemImage: {
    width: 90,
    height: 90,
    borderRadius: 12,
    backgroundColor: Colors.card,
  },
  cartItemInfo: {
    flex: 1,
    gap: 4,
  },
  cartItemCategory: {
    fontFamily: "Inter_500Medium",
    fontSize: 10,
    letterSpacing: 1.5,
    color: Colors.gold,
    textTransform: "uppercase",
  },
  cartItemName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.text,
    lineHeight: 20,
  },
  cartItemPrice: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    color: Colors.goldLight,
  },
  qtyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginTop: 4,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: Colors.text,
    minWidth: 20,
    textAlign: "center",
  },
  separator: {
    height: 1,
    backgroundColor: Colors.cardBorder,
    marginVertical: 16,
  },
  checkoutBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.cardBorder,
    paddingHorizontal: 24,
    paddingTop: 16,
    gap: 12,
  },
  totalRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  totalLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: Colors.textSecondary,
  },
  totalAmount: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: Colors.text,
  },
  checkoutBtn: {
    backgroundColor: Colors.gold,
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  checkoutBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: Colors.background,
  },
  guestTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 20,
    color: Colors.text,
    textAlign: "center",
  },
  guestText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  signInBtn: {
    backgroundColor: Colors.gold,
    borderRadius: 12,
    paddingHorizontal: 28,
    paddingVertical: 14,
    marginTop: 8,
  },
  signInBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: Colors.background,
  },
  continueBtn: {
    marginTop: 4,
  },
  continueBtnText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: Colors.textSecondary,
  },
  successCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: Colors.gold,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  successTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    color: Colors.text,
  },
  successText: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: "center",
  },
});
