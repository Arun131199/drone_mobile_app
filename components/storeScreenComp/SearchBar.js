import React from "react";
import { View, TextInput, StyleSheet, Text } from "react-native";
import { TrackedTouchableOpacity as TouchableOpacity } from "../TrackedTouchable";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";
import { Analytics } from "../../service/analytics";

export default function SearchBar({ value, onChangeText, cartCount = 0, onCartPress }) {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      <Ionicons name="search" size={20} color={colors.textSecondary} />

      <TextInput
        placeholder="Search Drone Parts..."
        placeholderTextColor={colors.textSecondary}
        value={value}
        onChangeText={onChangeText}
        returnKeyType="search"
        onSubmitEditing={() => Analytics.logEvent("product_search_submitted")}
        style={[styles.input, { color: colors.text }]}
      />
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={`Open cart${cartCount > 0 ? `, ${cartCount} items` : ""}`}
        onPress={onCartPress}
        style={styles.cartButton}
        activeOpacity={0.7}
      >
        <Ionicons name="cart-outline" size={23} color="#eab308" />
        {cartCount > 0 && (
          <View style={styles.cartBadge}>
            <Text style={styles.cartBadgeText}>{cartCount > 99 ? "99+" : cartCount}</Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    margin: 15,
    backgroundColor: "#F5F5F5",
    borderRadius: 10,
    paddingHorizontal: 15,
    height: 50,
  },

  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
  },
  cartButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  cartBadge: {
    position: "absolute",
    top: 0,
    right: -2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 3,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#DC2626",
  },
  cartBadgeText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "700",
  },
});