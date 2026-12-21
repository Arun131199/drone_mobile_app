import React, { useEffect, useRef, useState } from "react";
import { Animated, FlatList, Image, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Reanimated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { TrackedPressable as Pressable } from "../TrackedTouchable";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "../../contexts/ThemeContext";

const GOLD = "#eab308";
const GOLD_DARK = "#ca8a04";
const GOLD_GRADIENT = ["#facc15", "#eab308", "#ca8a04"];
// The customer's choice is kept, so the store opens the same way next time
const COLLAPSED_KEY = "storeSidebarCollapsed";
const COLLAPSED_WIDTH = 60;
const LABEL_HEIGHT = 35; // 2 lines + gap above
// One timing for width, labels and arrow, so they move together
const TIMING = { duration: 280, easing: Easing.bezier(0.4, 0, 0.2, 1) };

const FALLBACK_ICONS = {
  DRONE: "airplane-outline",
  SPARE_PARTS: "construct-outline",
  ACCESSORIES: "headset-outline",
  BATTERIES: "battery-charging-outline",
  CAMERAS: "camera-outline",
  CONTROLLERS: "game-controller-outline",
  ESC: "flash-outline",
  GPS: "navigate-outline",
  MOTOR: "cog-outline",
  FLIGHT_CONTROL_BOARD: "hardware-chip-outline",
  FRAMES: "grid-outline",
  OTHER: "pricetags-outline",
};

const iconFor = (item) => {
  if (item.code === "ALL") return "apps";
  if (item.icon && Ionicons.glyphMap?.[item.icon]) return item.icon;
  return FALLBACK_ICONS[item.code] || "pricetag-outline";
};

// Active aana "-outline" illama filled icon kaatum (glyph irundha mattum)
const filledIcon = (name) => {
  const filled = name.replace(/-outline$/, "");
  return Ionicons.glyphMap?.[filled] ? filled : name;
};

function CategoryItem({ item, count, isActive, onPress, isDark, colors, open }) {
  const anim = useRef(new Animated.Value(isActive ? 1 : 0)).current;
  const press = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(anim, { toValue: isActive ? 1 : 0, useNativeDriver: true, friction: 6, tension: 120 }).start();
  }, [isActive, anim]);

  const iconName = iconFor(item);
  const iconScale = anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1] });
  const barScale = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });

  // Names fade out in the first half of closing, so the shrinking width never squeezes the text
  const labelStyle = useAnimatedStyle(() => ({
    opacity: interpolate(open.value, [0.5, 1], [0, 1], "clamp"),
    height: interpolate(open.value, [0, 1], [0, LABEL_HEIGHT]),
  }));

  const mutedBg = isDark ? "rgba(255,255,255,0.06)" : "#F4F5F7";
  const activeCardBg = isDark ? "rgba(234,179,8,0.14)" : "#FFFBEB";

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => Animated.spring(press, { toValue: 0.94, useNativeDriver: true, speed: 40 }).start()}
      onPressOut={() => Animated.spring(press, { toValue: 1, useNativeDriver: true, speed: 40 }).start()}
      accessibilityRole="button"
      accessibilityState={{ selected: isActive }}
      accessibilityLabel={`${item.name}, ${count} products`}
    >
      <Animated.View
        style={[
          styles.item,
          { transform: [{ scale: press }] },
          isActive && [styles.itemActive, { backgroundColor: activeCardBg }],
        ]}
      >
        {/* left accent bar */}
        <Animated.View style={[styles.accentBar, { transform: [{ scaleY: barScale }] }]} />

        <Animated.View style={{ transform: [{ scale: iconScale }] }}>
          {isActive ? (
            <LinearGradient colors={GOLD_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.iconBubble, styles.iconBubbleActive]}>
              {item.imageUrl ? (
                <Image source={{ uri: item.imageUrl }} style={styles.iconImage} />
              ) : (
                <Ionicons name={filledIcon(iconName)} size={16} color="#fff" />
              )}
            </LinearGradient>
          ) : (
            <View style={[styles.iconBubble, { backgroundColor: mutedBg }]}>
              {item.imageUrl ? (
                <Image source={{ uri: item.imageUrl }} style={styles.iconImage} />
              ) : (
                <Ionicons name={iconName} size={16} color={colors.textSecondary} />
              )}
            </View>
          )}

          {count > 0 && (
            <View style={[styles.countPill, isActive ? styles.countPillActive : { backgroundColor: isDark ? "#374151" : "#E5E7EB" }]}>
              <Text style={[styles.countText, { color: isActive ? GOLD_DARK : colors.textSecondary }]}>
                {count > 99 ? "99+" : count}
              </Text>
            </View>
          )}
        </Animated.View>

        <Reanimated.View style={[styles.labelWrap, labelStyle]}>
        <Text
          style={[styles.label, { color: isActive ? (isDark ? "#FDE68A" : "#92400E") : colors.textSecondary }, isActive && styles.labelActive]}
          numberOfLines={2}
        >
          {item.name}
        </Text>
        </Reanimated.View>
      </Animated.View>
    </Pressable>
  );
}

/**
 * categories = admin dashboard la create panna categories (MenuScreen la irundhu varum)
 * selectedCategory = category code ("ALL" = ellaam)
 */
export default function CategorySidebar({
  categories = [],
  counts = {},
  totalCount = 0,
  selectedCategory,
  onSelectCategory,
}) {
  const { isDark, colors } = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const openWidth = Math.min(110, Math.round(screenWidth * 0.27));
  const [collapsed, setCollapsed] = useState(false);
  const open = useSharedValue(1); // 1 = names shown, 0 = icons only

  useEffect(() => {
    AsyncStorage.getItem(COLLAPSED_KEY)
      .then((saved) => {
        if (saved === "true") {
          setCollapsed(true);
          open.value = 0; // no animation when the screen opens
        }
      })
      .catch(() => {});
  }, [open]);

  const toggle = () => {
    const next = !collapsed;
    setCollapsed(next);
    open.value = withTiming(next ? 0 : 1, TIMING);
    AsyncStorage.setItem(COLLAPSED_KEY, String(next)).catch(() => {});
  };

  const containerStyle = useAnimatedStyle(() => ({
    width: interpolate(open.value, [0, 1], [COLLAPSED_WIDTH, openWidth]),
  }));
  const titleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(open.value, [0.6, 1], [0, 1], "clamp"),
    maxWidth: interpolate(open.value, [0, 1], [0, 60]),
    marginRight: interpolate(open.value, [0, 1], [0, 6]),
  }));
  const arrowStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${interpolate(open.value, [0, 1], [180, 0])}deg` }],
  }));

  const data = [{ code: "ALL", name: "All", imageUrl: null }, ...categories];

  return (
    <Reanimated.View
      style={[
        styles.container,
        containerStyle,
        { backgroundColor: isDark ? colors.card : "#FAFAFB", borderRightColor: isDark ? colors.border : "#EEF0F3" },
      ]}
    >
      <Pressable
        onPress={toggle}
        hitSlop={6}
        style={styles.header}
        accessibilityRole="button"
        accessibilityState={{ expanded: !collapsed }}
        accessibilityLabel={collapsed ? "Show category names" : "Hide category names"}
      >
        <Reanimated.Text
          numberOfLines={1}
          style={[styles.headerTitle, { color: colors.textSecondary }, titleStyle]}
        >
          SHOP BY
        </Reanimated.Text>
        <Reanimated.View style={[styles.headerIcon, arrowStyle]}>
          <Ionicons name="chevron-back" size={14} color={GOLD_DARK} />
        </Reanimated.View>
      </Pressable>

      <FlatList
        data={data}
        keyExtractor={(item) => item.code}
        renderItem={({ item }) => (
          <CategoryItem
            item={item}
            count={item.code === "ALL" ? totalCount : counts[item.code] || 0}
            isActive={selectedCategory === item.code}
            onPress={() => onSelectCategory(item.code)}
            isDark={isDark}
            colors={colors}
            open={open}
          />
        )}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
    </Reanimated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRightWidth: 1,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    paddingTop: 6,
    paddingBottom: 2,
  },
  headerIcon: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: "#FEF3C7",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  listContent: {
    paddingHorizontal: 6,
    paddingBottom: 24,
    gap: 4,
  },
  item: {
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 14,
    overflow: "hidden",
  },
  itemActive: {
    shadowColor: GOLD,
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  accentBar: {
    position: "absolute",
    left: 0,
    top: 12,
    bottom: 12,
    width: 3.5,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
    backgroundColor: GOLD,
  },
  countPillActive: {
    backgroundColor: "#FEF3C7",
  },
  labelWrap: {
    alignSelf: "stretch",
    overflow: "hidden",
  },
  label: {
    marginTop: 7,
    fontSize: 11.5,
    lineHeight: 14,
    fontWeight: "600",
    textAlign: "center",
  },
  labelActive: {
    fontWeight: "800",
  },

  iconBubble: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  iconBubbleActive: {
    shadowColor: GOLD_DARK,
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  iconImage: {
    width: 36,
    height: 36,
  },
  countPill: {
    position: "absolute",
    top: -5,
    right: -9,
    minWidth: 17,
    height: 15,
    paddingHorizontal: 4,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },
  countText: {
    fontSize: 8.5,
    fontWeight: "800",
  },
});