import { useEffect, useState } from "react";
import { Animated, Image, Keyboard, Platform, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { TrackedTouchableOpacity as TouchableOpacity } from "../TrackedTouchable";
import { rupees } from "../../utils/rpto";

const HEIGHT = 58;
/** Extra space lists need at their end while the bar shows. */
export const CART_BAR_SPACE = HEIGHT + 12;

/** "2 items, total, View cart" bar above the bottom navigation. Show it only when the cart has items. */
export default function CartBar({ items = [], count, total, bottom, onPress }) {
  const [enter] = useState(() => new Animated.Value(0));
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  useEffect(() => {
    Animated.spring(enter, { toValue: 1, friction: 8, tension: 80, useNativeDriver: true }).start();
  }, [enter]);

  // Android lifts the bar with the keyboard, where it would cover the search results
  useEffect(() => {
    if (Platform.OS !== "android") return undefined;
    const show = Keyboard.addListener("keyboardDidShow", () => setKeyboardOpen(true));
    const hide = Keyboard.addListener("keyboardDidHide", () => setKeyboardOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  if (keyboardOpen) return null;

  const countText = `${count} ${count === 1 ? "item" : "items"}`;
  const photos = items.map((i) => i.image || i.images?.[0]).filter(Boolean).slice(0, 2);

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          bottom,
          opacity: enter.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: "clamp" }),
          transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }],
        },
      ]}
    >
      <TouchableOpacity
        trackName="store_cart_bar"
        style={styles.bar}
        activeOpacity={0.9}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`View cart, ${countText}, ${rupees(total)}`}
      >
        {photos.length > 0 && (
          <View style={styles.photos}>
            {photos.map((uri, i) => (
              <Image key={`${uri}-${i}`} source={{ uri }} resizeMode="contain" style={[styles.photo, i > 0 && styles.photoNext]} />
            ))}
          </View>
        )}
        <View style={styles.info}>
          <Text style={styles.count} numberOfLines={1}>{countText}</Text>
          <Text style={styles.total} numberOfLines={1} adjustsFontSizeToFit>{rupees(total)}</Text>
        </View>
        <View style={styles.button}>
          <Text style={styles.buttonText} maxFontSizeMultiplier={1.2}>View cart</Text>
          <Ionicons name="chevron-forward" size={15} color="#1A1A1A" />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 12, right: 12 },
  bar: {
    height: HEIGHT,
    borderRadius: 18,
    backgroundColor: "#111827",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingLeft: 10,
    paddingRight: 8,
    shadowColor: "#0F172A",
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  photos: { flexDirection: "row" },
  photo: { width: 38, height: 38, borderRadius: 11, borderWidth: 2, borderColor: "#111827", backgroundColor: "#FFFFFF" },
  photoNext: { marginLeft: -14 },
  info: { flex: 1 },
  count: { fontSize: 12, fontWeight: "600", color: "#D1D5DB" },
  total: { fontSize: 16, fontWeight: "800", color: "#FFFFFF" },
  button: {
    height: 42,
    borderRadius: 13,
    paddingHorizontal: 13,
    backgroundColor: "#EAB308",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  buttonText: { fontSize: 14, fontWeight: "800", color: "#1A1A1A" },
});
