import React from "react";
import { FlatList, StyleSheet, View, Text } from "react-native";
import StoreCard from "../cards/StoreCard.jsx";
import { useTheme } from "../../contexts/ThemeContext";
import { useTabBarSpace } from "../../navigation/FloatingTabBar";
import { ProductGridSkeleton } from "./StoreSkeleton";

const SPACER = { id: "spacer", spacer: true };

export default function ProductGrid({
  products = [],
  loading = false,
  selectedCategory,
  searchText,
  onProductPress,
  cartQuantities = {},
  onQuantityChange,
  bottomSpace = 0, // room for the cart bar
}) {
  const tabBarSpace = useTabBarSpace();
  const filteredProducts = products.filter((item) => {
    const matchCategory = selectedCategory === "ALL" || item.category === selectedCategory;

    const search = (searchText || "").toLowerCase();
    const matchSearch =
      !search ||
      item.name.toLowerCase().includes(search) ||
      (item.brand || "").toLowerCase().includes(search);
    return matchCategory && matchSearch;
  });

  const { colors } = useTheme();

  if (loading) {
    return <ProductGridSkeleton />;
  }

  if (filteredProducts.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No products found</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={{ flex: 1 }}
      contentContainerStyle={[styles.contentContainer, { paddingBottom: 24 + tabBarSpace + bottomSpace }]}
      // an empty cell keeps a single last product at half width
      data={filteredProducts.length % 2 ? [...filteredProducts, SPACER] : filteredProducts}
      extraData={cartQuantities}
      keyExtractor={(item) => item.id.toString()}
      numColumns={2}
      columnWrapperStyle={styles.columnWrapper}
      showsVerticalScrollIndicator={false}
      renderItem={({ item, index }) => item.spacer ? <View style={styles.spacer} /> : (
        <StoreCard
          image={item.images?.[0]}
          name={item.name}
          price={item.price}
          ratings={item.rating}
          discount={item.discount}
          originalPrice={item.originalPrice}
          inStock={item.inStock !== false}
          index={index}
          stock={item.stock}
          quantity={cartQuantities[item.id] || 0}
          onQuantityChange={(quantity) => onQuantityChange?.(item, quantity)}
          onPress={() => onProductPress?.(item)}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  columnWrapper: {
    paddingHorizontal: 10,
    gap: 10,
  },
  spacer: { flex: 1 },
  contentContainer: {
    paddingTop: 12,
    paddingBottom: 24,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 16,
    color: "#6B7280",
    textAlign: "center",
  },
});