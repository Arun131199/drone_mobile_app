import React from "react";
import { FlatList, StyleSheet, View, Text, Dimensions } from "react-native";
import { products } from "../../utils/data/products.js";
import StoreCard from "../cards/StoreCard.jsx";
import { useNavigation } from "@react-navigation/native";

export default function ProductGrid({
  selectedCategory,
  searchText,
  onProductPress,
  onAddToCart,
  onBuyNow,
  onFavorite,
}) {

  const filteredProducts = products.filter((item) => {
    const matchCategory = item.categoryId === selectedCategory;
    const search = searchText.toLowerCase();
    const matchSearch =
  item.name.toLowerCase().includes(search) ||
  item.brand.toLowerCase().includes(search);
    return matchCategory && matchSearch;
  });

  const navigation=useNavigation()

  if (filteredProducts.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No products found</Text>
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
          image={item.images.slice(0,1)[0]}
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
          onFavorite={(favorite) => onFavorite?.(item, favorite)}
          onPress={() => {
            onProductPress?.(item)
            console.log("Product pressed:", item);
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