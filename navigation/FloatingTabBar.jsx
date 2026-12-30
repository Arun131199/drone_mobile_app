import { useContext, useEffect, useRef, useState } from "react";
import { Animated, Keyboard, Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { BottomTabBarHeightContext } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../contexts/ThemeContext";
import TabBarShape from "./TabBarShape";

const BAR_HEIGHT = 66;
const BAR_SIDE = 12; // gap between the bar and the screen edge
const BAR_PADDING = 18;
const BUTTON_SIZE = 46;
const POP_UP = 25; // lifts the gold button so its middle sits on the top edge of the bar
const CURVE_RADIUS = BUTTON_SIZE / 2 + 6; // leaves a gap between the button and the curve

const barBottom = (insets) => Math.max(insets.bottom + 6, 12);

/**
 * Space a scrolling screen must leave at its end so the floating bar does not cover the last item.
 * Outside the tabs there is no bar, so only the phone's own bottom inset is returned.
 */
export function useTabBarSpace() {
    const insets = useSafeAreaInsets();
    const insideTabs = useContext(BottomTabBarHeightContext) !== undefined;
    return insideTabs ? BAR_HEIGHT + barBottom(insets) + POP_UP : insets.bottom;
}

function TabItem({ label, icon, badge, focused, colors, isDark, onPress, onLongPress }) {
    const [active] = useState(() => new Animated.Value(focused ? 1 : 0));

    useEffect(() => {
        Animated.spring(active, { toValue: focused ? 1 : 0, friction: 7, tension: 90, useNativeDriver: true }).start();
    }, [active, focused]);

    const inactive = active.interpolate({ inputRange: [0, 1], outputRange: [1, 0], extrapolate: "clamp" });
    const grey = isDark ? "#94A3B8" : "#64748B";

    return (
        <Pressable
            onPress={onPress}
            onLongPress={onLongPress}
            style={styles.item}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={badge > 0 ? `${label}, ${badge} new` : label}
        >
            <Animated.View
                style={[
                    styles.iconBox,
                    { transform: [{ translateY: active.interpolate({ inputRange: [0, 1], outputRange: [0, -POP_UP] }) }] },
                ]}
            >
                <Animated.View
                    style={[
                        styles.button,
                        {
                            opacity: active.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: "clamp" }),
                            transform: [{ scale: active.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }],
                        },
                    ]}
                >
                    <LinearGradient colors={["#FCD34D", "#EAB308"]} style={styles.buttonFill}>
                        <Ionicons name={icon} size={22} color="#1A1A1A" />
                    </LinearGradient>
                </Animated.View>
                <Animated.View style={{ opacity: inactive }}>
                    <Ionicons name={`${icon}-outline`} size={23} color={grey} />
                </Animated.View>
                {badge > 0 && !focused && (
                    <View style={[styles.badge, { borderColor: colors.surface }]}>
                        <Text style={styles.badgeText} maxFontSizeMultiplier={1}>
                            {badge > 99 ? "99+" : badge}
                        </Text>
                    </View>
                )}
            </Animated.View>
            <Text
                numberOfLines={1}
                maxFontSizeMultiplier={1.1}
                style={[styles.label, { color: focused ? (isDark ? "#FFFFFF" : "#111827") : grey }, focused && styles.labelOn]}
            >
                {label}
            </Text>
        </Pressable>
    );
}

/** Floating bottom bar: the selected tab's icon rises as a gold button, and the bar curves in below it. */
export default function FloatingTabBar({ state, descriptors, navigation, icons, badges = {} }) {
    const insets = useSafeAreaInsets();
    const { isDark, colors } = useTheme();
    const { width: screenWidth } = useWindowDimensions();
    const [keyboardOpen, setKeyboardOpen] = useState(false);
    // The tapped tab lights up at once; its page, which can take a moment to build, opens right after
    const [tapped, setTapped] = useState(null);
    const opening = useRef(null);
    const selected = tapped ?? state.index;

    useEffect(() => {
        setTapped(null);
    }, [state.index]);
    useEffect(() => () => cancelAnimationFrame(opening.current), []);

    const openTab = (route, index) => {
        cancelAnimationFrame(opening.current);
        setTapped(index);
        // One frame later, so the bar is already moving while the page opens
        opening.current = requestAnimationFrame(() => {
            if (index === state.index) setTapped(null); // tapped another tab and came straight back
            else navigation.navigate(route.name, route.params);
        });
    };

    // Android moves the bar up with the keyboard, where it would cover the search results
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

    const barWidth = screenWidth - BAR_SIDE * 2;
    const tabWidth = (barWidth - BAR_PADDING * 2) / state.routes.length;

    return (
        <View
            accessibilityRole="tablist"
            style={[styles.bar, { bottom: barBottom(insets), width: barWidth }]}
        >
            <TabBarShape
                width={barWidth}
                height={BAR_HEIGHT}
                center={BAR_PADDING + tabWidth * (selected + 0.5)}
                radius={CURVE_RADIUS}
                color={colors.surface}
            />
            {state.routes.map((route, index) => {
                const focused = selected === index;
                const label = descriptors[route.key].options.tabBarLabel ?? route.name;

                return (
                    <TabItem
                        key={route.key}
                        label={label}
                        icon={icons[route.name] ?? "ellipse"}
                        badge={badges[route.name] ?? 0}
                        focused={focused}
                        colors={colors}
                        isDark={isDark}
                        onPress={() => {
                            const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
                            if (!focused && !event.defaultPrevented) openTab(route, index);
                        }}
                        onLongPress={() => navigation.emit({ type: "tabLongPress", target: route.key })}
                    />
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    bar: {
        position: "absolute",
        left: BAR_SIDE,
        height: BAR_HEIGHT,
        flexDirection: "row",
        paddingHorizontal: BAR_PADDING,
    },
    item: { flex: 1, alignItems: "center", justifyContent: "flex-end", paddingBottom: 10 },
    iconBox: { width: BUTTON_SIZE, height: 28, alignItems: "center", justifyContent: "center" },
    button: {
        position: "absolute",
        top: (28 - BUTTON_SIZE) / 2,
        left: 0,
        width: BUTTON_SIZE,
        height: BUTTON_SIZE,
        borderRadius: BUTTON_SIZE / 2,
        backgroundColor: "#EAB308",
        shadowColor: "#B48200",
        shadowOpacity: 0.3,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 3 },
        elevation: 4,
    },
    buttonFill: { flex: 1, borderRadius: BUTTON_SIZE / 2, alignItems: "center", justifyContent: "center" },
    label: { fontSize: 11, lineHeight: 14, fontWeight: "600", marginTop: 3 },
    // bigger and bold; the negative margin lets a long name use a little of the space beside it
    labelOn: { fontSize: 13, lineHeight: 16, fontWeight: "800", marginTop: 2, marginBottom: -1, marginHorizontal: -6 },
    badge: {
        position: "absolute",
        top: -5,
        right: 2,
        minWidth: 19,
        height: 19,
        borderRadius: 10,
        borderWidth: 1.5,
        backgroundColor: "#DC2626",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 3,
    },
    badgeText: { color: "#fff", fontSize: 10, lineHeight: 13, fontWeight: "700" },
});
