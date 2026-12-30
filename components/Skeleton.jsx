import { useEffect, useState } from "react";
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "../contexts/ThemeContext";

/** Starts one shimmer for a whole loading screen; pass it to every SkeletonBlock on it. */
export function useShimmer() {
    const [shimmer] = useState(() => new Animated.Value(0));

    useEffect(() => {
        let loop;
        let cancelled = false;
        AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
            if (cancelled || reduce) return;
            loop = Animated.loop(
                Animated.timing(shimmer, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
            );
            loop.start();
        });
        return () => {
            cancelled = true;
            loop?.stop();
        };
    }, [shimmer]);

    return shimmer;
}

/** Grey shape shown where content will appear. */
export default function SkeletonBlock({ shimmer, style }) {
    const { isDark } = useTheme();
    const light = isDark ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.85)";

    return (
        <View style={[styles.block, { backgroundColor: isDark ? "#334155" : "#E8EBF0" }, style]}>
            <Animated.View
                style={[
                    StyleSheet.absoluteFill,
                    { transform: [{ translateX: shimmer.interpolate({ inputRange: [0, 1], outputRange: [-200, 200] }) }] },
                ]}
            >
                <LinearGradient
                    colors={["rgba(255,255,255,0)", light, "rgba(255,255,255,0)"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={StyleSheet.absoluteFill}
                />
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    block: { overflow: "hidden", borderRadius: 6 },
});
