import React from "react";
import { FlatList, StyleSheet, View, Text, ActivityIndicator } from "react-native";
import StoreCard from "../cards/StoreCard.jsx";
import { useTheme } from "../../contexts/ThemeContext";

export default function ProductGrid({
  products = [],
  loading = false,
  selectedCategory,
  searchText,
  onProductPress,
  onAddToCart,
  onBuyNow,
}) {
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
    return (
      <View style={styles.emptyContainer}>
        <ActivityIndicator size="large" color="#eab308" />
      </View>
    );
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
      data={filteredProducts}
      keyExtractor={(item) => item.id.toString()}
      numColumns={2}
      columnWrapperStyle={styles.columnWrapper}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
      renderItem={({ item, index }) => (
        <StoreCard
          image={item.images?.[0]}
          name={item.name}
          price={item.price}
          ratings={item.rating}
          discount={item.discount}
          originalPrice={item.originalPrice}
          category={item.category}
          inStock={item.inStock !== false}
          description={item.description}
          index={index}
          onAddCard={() => {
            onAddToCart?.(item);
          }}
          onBuy={() => {
            onBuyNow?.(item);
          }}
          onPress={() => {
            onProductPress?.(item);
          }}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  columnWrapper: {
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    gap: 12,
  },
  contentContainer: {
    paddingVertical: 12,
    paddingBottom: 40,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
});