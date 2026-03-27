import { useListProducts } from "@workspace/api-client-react";
import { router, useLocalSearchParams } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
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
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Colors from "@/constants/colors";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 48) / 2;

const CATEGORIES = ["All", "Rings", "Necklaces", "Bracelets", "Earrings", "Gold", "Silver"];

type Product = {
  id: number;
  name: string;
  price: number;
  category: string;
  imageUrl?: string;
  description?: string;
  stock?: number;
};

function ProductGridCard({ product }: { product: Product }) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.gridCard,
        pressed && { opacity: 0.9, transform: [{ scale: 0.97 }] },
      ]}
      onPress={() =>
        router.push({ pathname: "/product/[id]", params: { id: String(product.id) } })
      }
    >
      <Image
        source={{
          uri: product.imageUrl || "https://placehold.co/400x400/1E1C16/C9A84C?text=Jewel",
        }}
        style={styles.gridCardImage}
        resizeMode="cover"
      />
      <LinearGradient
        colors={["transparent", "rgba(12,12,12,0.98)"]}
        style={styles.gridCardGradient}
      />
      <View style={styles.gridCardInfo}>
        <Text style={styles.gridCardCat}>{product.category}</Text>
        <Text style={styles.gridCardName} numberOfLines={2}>{product.name}</Text>
        <Text style={styles.gridCardPrice}>
          ₹{product.price.toLocaleString("en-IN")}
        </Text>
      </View>
    </Pressable>
  );
}

export default function ShopScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ category?: string }>();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  useEffect(() => {
    if (params.category) {
      const formatted =
        params.category.charAt(0).toUpperCase() + params.category.slice(1).toLowerCase();
      const match = CATEGORIES.find((c) => c.toLowerCase() === formatted.toLowerCase());
      if (match) setSelectedCategory(match);
    }
  }, [params.category]);

  const { data: products, isLoading } = useListProducts({
    params: {
      category: selectedCategory === "All" ? undefined : selectedCategory,
      search: search || undefined,
    },
  });

  const filtered = products ?? [];

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>The Collection</Text>
        <Text style={styles.headerSub}>
          {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}
        </Text>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Feather name="search" size={16} color={Colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Search pieces..."
            placeholderTextColor={Colors.textMuted}
            selectionColor={Colors.gold}
            returnKeyType="search"
          />
          {!!search && (
            <Pressable onPress={() => setSearch("")} hitSlop={8}>
              <Feather name="x" size={14} color={Colors.textMuted} />
            </Pressable>
          )}
        </View>
      </View>

      {/* Categories */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.catsRow}
      >
        {CATEGORIES.map((cat) => (
          <Pressable
            key={cat}
            style={[
              styles.catPill,
              selectedCategory === cat && styles.catPillActive,
            ]}
            onPress={() => setSelectedCategory(cat)}
          >
            <Text
              style={[
                styles.catPillText,
                selectedCategory === cat && styles.catPillTextActive,
              ]}
            >
              {cat}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Grid */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={Colors.gold} size="large" />
          <Text style={styles.loadingText}>Loading collection...</Text>
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Feather name="package" size={40} color={Colors.textMuted} />
          <Text style={styles.emptyTitle}>No pieces found</Text>
          <Text style={styles.emptyText}>Try a different search or category</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          numColumns={2}
          keyExtractor={(item) => String(item.id)}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={[
            styles.gridContent,
            { paddingBottom: Platform.OS === "web" ? 84 + 34 : 110 },
          ]}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => <ProductGridCard product={item} />}
          scrollEnabled={filtered.length > 0}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  headerTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    color: Colors.text,
  },
  headerSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 2,
  },
  searchRow: {
    paddingHorizontal: 24,
    marginBottom: 14,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  searchInput: {
    flex: 1,
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.text,
    padding: 0,
  },
  catsRow: {
    paddingHorizontal: 24,
    paddingBottom: 16,
    gap: 8,
  },
  catPill: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    borderRadius: 50,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  catPillActive: {
    backgroundColor: Colors.gold,
    borderColor: Colors.gold,
  },
  catPillText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  catPillTextActive: {
    color: Colors.background,
    fontFamily: "Inter_600SemiBold",
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loadingText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.textSecondary,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 18,
    color: Colors.text,
  },
  emptyText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  gridContent: {
    paddingHorizontal: 24,
    paddingTop: 4,
    gap: 14,
  },
  gridRow: {
    gap: 14,
  },
  gridCard: {
    width: CARD_WIDTH,
    height: 220,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: Colors.card,
  },
  gridCardImage: {
    width: "100%",
    height: "100%",
  },
  gridCardGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "65%",
  },
  gridCardInfo: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 12,
  },
  gridCardCat: {
    fontFamily: "Inter_500Medium",
    fontSize: 9,
    letterSpacing: 1.5,
    color: Colors.gold,
    marginBottom: 3,
    textTransform: "uppercase",
  },
  gridCardName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: Colors.text,
    lineHeight: 18,
    marginBottom: 5,
  },
  gridCardPrice: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    color: Colors.goldLight,
  },
});
