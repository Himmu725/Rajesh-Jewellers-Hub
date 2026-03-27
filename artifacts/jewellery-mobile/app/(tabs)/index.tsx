import { useListProducts, useGetCurrentUser } from "@workspace/api-client-react";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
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
const CARD_WIDTH = (width - 48) / 2;
const FEATURED_WIDTH = width - 48;

const CATEGORIES = [
  { id: "rings", label: "Rings", icon: "award" as const },
  { id: "necklaces", label: "Necklaces", icon: "sun" as const },
  { id: "bracelets", label: "Bracelets", icon: "link" as const },
  { id: "earrings", label: "Earrings", icon: "star" as const },
  { id: "gold", label: "Gold", icon: "layers" as const },
  { id: "silver", label: "Silver", icon: "circle" as const },
];

type Product = {
  id: number;
  name: string;
  price: number;
  category: string;
  imageUrl?: string;
  description?: string;
  stock?: number;
};

function ProductCard({ product }: { product: Product }) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.productCard,
        pressed && { opacity: 0.9, transform: [{ scale: 0.97 }] },
      ]}
      onPress={() => router.push({ pathname: "/product/[id]", params: { id: String(product.id) } })}
    >
      <Image
        source={{ uri: product.imageUrl || "https://placehold.co/400x400/1E1C16/C9A84C?text=Jewel" }}
        style={styles.productImage}
        resizeMode="cover"
      />
      <LinearGradient
        colors={["transparent", "rgba(12,12,12,0.95)"]}
        style={styles.productGradient}
      />
      <View style={styles.productInfo}>
        <Text style={styles.productCategory}>{product.category}</Text>
        <Text style={styles.productName} numberOfLines={2}>{product.name}</Text>
        <Text style={styles.productPrice}>₹{product.price.toLocaleString("en-IN")}</Text>
      </View>
    </Pressable>
  );
}

function FeaturedCard({ product }: { product: Product }) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.featuredCard,
        pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
      ]}
      onPress={() => router.push({ pathname: "/product/[id]", params: { id: String(product.id) } })}
    >
      <Image
        source={{ uri: product.imageUrl || "https://placehold.co/800x400/1E1C16/C9A84C?text=Jewel" }}
        style={styles.featuredImage}
        resizeMode="cover"
      />
      <LinearGradient
        colors={["transparent", "rgba(12,12,12,0.97)"]}
        style={styles.featuredGradient}
      />
      <View style={styles.featuredInfo}>
        <View style={styles.featuredBadge}>
          <Text style={styles.featuredBadgeText}>FEATURED</Text>
        </View>
        <Text style={styles.featuredName} numberOfLines={2}>{product.name}</Text>
        <View style={styles.featuredBottom}>
          <Text style={styles.featuredPrice}>₹{product.price.toLocaleString("en-IN")}</Text>
          <View style={styles.featuredBtn}>
            <Feather name="arrow-right" size={16} color={Colors.background} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { token } = useAuth();
  const { data: currentUser } = useGetCurrentUser({ query: { enabled: !!token, retry: false } });
  const { data: products, isLoading } = useListProducts({});
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const featured = products?.slice(0, 3) ?? [];
  const newArrivals = products?.slice(0, 6) ?? [];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 84 + 34 : 100 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPadding + 16 }]}>
        <View>
          <Text style={styles.brandName}>RAJESH & SONS</Text>
          <Text style={styles.tagline}>Timeless Elegance, Trusted Legacy</Text>
        </View>
        <Pressable
          onPress={() => token ? router.push("/(tabs)/profile") : router.push("/(auth)/login")}
          hitSlop={8}
        >
          <View style={styles.avatarBtn}>
            <Feather name="user" size={18} color={Colors.gold} />
          </View>
        </Pressable>
      </View>

      {/* Welcome */}
      {currentUser && (
        <View style={styles.welcomeBar}>
          <Text style={styles.welcomeText}>
            Welcome back, <Text style={styles.welcomeName}>{currentUser.name?.split(" ")[0]}</Text>
          </Text>
        </View>
      )}

      {/* Hero */}
      <View style={styles.heroSection}>
        <LinearGradient
          colors={[Colors.surface, Colors.card]}
          style={styles.heroCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.heroContent}>
            <Text style={styles.heroLabel}>NEW COLLECTION</Text>
            <Text style={styles.heroTitle}>Crafted for{"\n"}Eternity</Text>
            <Pressable
              style={({ pressed }) => [
                styles.heroBtn,
                pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] },
              ]}
              onPress={() => router.push("/(tabs)/shop")}
            >
              <Text style={styles.heroBtnText}>Explore Now</Text>
              <Feather name="arrow-right" size={14} color={Colors.background} />
            </Pressable>
          </View>
          <View style={styles.heroOrnamet}>
            <Feather name="award" size={80} color={Colors.gold} style={{ opacity: 0.15 }} />
          </View>
        </LinearGradient>
      </View>

      {/* Categories */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Categories</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesRow}
      >
        {CATEGORIES.map((cat) => (
          <Pressable
            key={cat.id}
            style={({ pressed }) => [
              styles.categoryChip,
              pressed && { opacity: 0.7 },
            ]}
            onPress={() => router.push({ pathname: "/(tabs)/shop", params: { category: cat.id } })}
          >
            <Feather name={cat.icon} size={18} color={Colors.gold} />
            <Text style={styles.categoryLabel}>{cat.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Featured */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Featured</Text>
        <Pressable onPress={() => router.push("/(tabs)/shop")}>
          <Text style={styles.seeAll}>See all</Text>
        </Pressable>
      </View>

      {isLoading ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator color={Colors.gold} />
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.featuredRow}
        >
          {featured.map((p) => (
            <FeaturedCard key={p.id} product={p} />
          ))}
        </ScrollView>
      )}

      {/* New Arrivals */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>New Arrivals</Text>
        <Pressable onPress={() => router.push("/(tabs)/shop")}>
          <Text style={styles.seeAll}>See all</Text>
        </Pressable>
      </View>

      <View style={styles.grid}>
        {newArrivals.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  brandName: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    letterSpacing: 3,
    color: Colors.gold,
  },
  tagline: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  avatarBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  welcomeBar: {
    paddingHorizontal: 24,
    marginBottom: 8,
  },
  welcomeText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.textSecondary,
  },
  welcomeName: {
    fontFamily: "Inter_600SemiBold",
    color: Colors.text,
  },
  heroSection: {
    paddingHorizontal: 24,
    marginBottom: 28,
  },
  heroCard: {
    borderRadius: 20,
    padding: 28,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroContent: {
    flex: 1,
  },
  heroLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 10,
    letterSpacing: 3,
    color: Colors.gold,
    marginBottom: 10,
  },
  heroTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: Colors.text,
    lineHeight: 36,
    marginBottom: 20,
  },
  heroBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.gold,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    alignSelf: "flex-start",
  },
  heroBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: Colors.background,
  },
  heroOrnamet: {
    opacity: 0.8,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    marginBottom: 14,
  },
  sectionTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: Colors.text,
  },
  seeAll: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: Colors.gold,
  },
  categoriesRow: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    gap: 10,
  },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    borderRadius: 50,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  categoryLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: Colors.text,
  },
  featuredRow: {
    paddingHorizontal: 24,
    paddingBottom: 28,
    gap: 14,
  },
  featuredCard: {
    width: FEATURED_WIDTH,
    height: 220,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: Colors.card,
  },
  featuredImage: {
    width: "100%",
    height: "100%",
  },
  featuredGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "60%",
  },
  featuredInfo: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
  },
  featuredBadge: {
    backgroundColor: Colors.gold,
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  featuredBadgeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 9,
    letterSpacing: 1.5,
    color: Colors.background,
  },
  featuredName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: Colors.text,
    marginBottom: 10,
  },
  featuredBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  featuredPrice: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: Colors.gold,
  },
  featuredBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.gold,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingRow: {
    height: 220,
    alignItems: "center",
    justifyContent: "center",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
    paddingHorizontal: 24,
  },
  productCard: {
    width: CARD_WIDTH,
    height: 200,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: Colors.card,
  },
  productImage: {
    width: "100%",
    height: "100%",
  },
  productGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "60%",
  },
  productInfo: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 12,
  },
  productCategory: {
    fontFamily: "Inter_500Medium",
    fontSize: 9,
    letterSpacing: 1.5,
    color: Colors.gold,
    marginBottom: 2,
    textTransform: "uppercase",
  },
  productName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: Colors.text,
    lineHeight: 18,
    marginBottom: 4,
  },
  productPrice: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    color: Colors.goldLight,
  },
});
