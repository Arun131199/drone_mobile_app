import { useCallback, useEffect, useRef, useState } from "react";
import {
    Animated,
    Easing,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { useTheme } from "../../contexts/ThemeContext";
import TrackedTouchable from "../TrackedTouchable";
import { formatPrice, getDefaultTest } from "../../service/mobileTestApi";

export default function TestBannerCard({ onVisibilityChange }) {
    const navigation = useNavigation();
    const { isDark, colors } = useTheme();
    const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
    const [test, setTest] = useState(null);
    const [noLiveTest, setNoLiveTest] = useState(false);

    // Subtle floating animation for the icon
    const floatAnim = useRef(new Animated.Value(0)).current;

    useFocusEffect(
        useCallback(() => {
            if (!isLoggedIn) {
                setTest(null);
                setNoLiveTest(false);
                return undefined;
            }

            let active = true;
            const loadTest = async () => {
                try {
                    const data = await getDefaultTest();
                    if (active) {
                        setTest(data);
                        setNoLiveTest(false);
                    }
                } catch (error) {
                    if (!active) return;
                    setTest(null);
                    if (error?.response?.status === 404) {
                        setNoLiveTest(true);
                    } else {
                        console.error(error);
                    }
                }
            };
            loadTest();

            return () => {
                active = false;
            };
        }, [isLoggedIn])
    );

    // Floating loop
    useEffect(() => {
        const loop = Animated.loop(
            Animated.sequence([
                Animated.timing(floatAnim, {
                    toValue: 1,
                    duration: 1800,
                    easing: Easing.inOut(Easing.sin),
                    useNativeDriver: true,
                }),
                Animated.timing(floatAnim, {
                    toValue: 0,
                    duration: 1800,
                    easing: Easing.inOut(Easing.sin),
                    useNativeDriver: true,
                }),
            ])
        );
        loop.start();
        return () => loop.stop();
    }, [floatAnim]);

    useEffect(() => {
        onVisibilityChange?.(!(isLoggedIn && noLiveTest));
    }, [isLoggedIn, noLiveTest, onVisibilityChange]);

    if (isLoggedIn && noLiveTest) {
        return null;
    }

    const handlePress = () => {
        if (!isLoggedIn) {
            navigation.navigate("Login", { returnTo: "TestIntro" });
            return;
        }
        navigation.navigate("TestIntro");
    };

    const translateY = floatAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, -8],
    });



    return (
        <TrackedTouchable
            trackName="test_banner_tap"
            activeOpacity={0.9}
            onPress={handlePress}
            style={styles.wrapper}
        >
            <LinearGradient
                colors={
                    isDark
                        ? ["#1E293B", "#0F172A"]
                        : ["#FFFBEB", "#FEF3C7"]
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[
                    styles.card,
                    {
                        borderColor: isDark ? "#334155" : "#FCD34D",
                    },
                ]}
            >
                {/* Decorative blobs */}
                <View style={styles.glowTop} />
                <View style={styles.glowBottom} />

                <View style={styles.cardContent}>
                    <View style={styles.textWrap}>
                        <View style={[styles.badge, isDark && styles.badgeDark]}>
                            <Ionicons name="sparkles" size={12} color="#B45309" />
                            <Text style={styles.badgeText}>QUICK CHALLENGE</Text>
                        </View>

                        <Text
                            style={[styles.title, { color: colors.text }]}
                            numberOfLines={2}
                        >
                            {test?.title || "Take a Test & Unlock Rewards"}
                        </Text>
                        <View style={styles.ctaRow}>
                            <LinearGradient
                                colors={["#FACC15", "#EAB308", "#D97706"]}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.cta}
                            >
                                <Text style={styles.ctaText}>Start </Text>
                                <Ionicons
                                    name="arrow-forward"
                                    size={16}
                                    color="#FFFFFF"
                                />
                            </LinearGradient>
                        </View>
                    </View>

                    <Animated.View
                        style={[
                            styles.iconWrap,
                            { transform: [{ translateY }] },
                        ]}
                    >
                        <LinearGradient
                            colors={["#FDE047", "#F59E0B", "#D97706"]}
                            style={styles.iconGradientRing}
                        >
                            <View
                                style={[
                                    styles.iconCircle,
                                    {
                                        backgroundColor: isDark
                                            ? "#0F172A"
                                            : "#FFFBEB",
                                    },
                                ]}
                            >
                                <Ionicons
                                    name="ribbon"
                                    size={32}
                                    color="#EAB308"
                                />
                            </View>
                        </LinearGradient>
                    </Animated.View>
                </View>
            </LinearGradient>
        </TrackedTouchable>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        marginHorizontal: 20,
    },
    card: {
        minHeight: 210,
        padding: 16,
        borderRadius: 22,
        borderWidth: 1.5,
        justifyContent: "center",
        overflow: "hidden",
        // Soft shadow
        shadowColor: "#EAB308",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.18,
        shadowRadius: 16,
        elevation: 6,
    },
    glowTop: {
        position: "absolute",
        top: -60,
        right: -40,
        width: 160,
        height: 160,
        borderRadius: 80,
        backgroundColor: "rgba(250,204,21,0.18)",
    },
    glowBottom: {
        position: "absolute",
        bottom: -80,
        left: -50,
        width: 180,
        height: 180,
        borderRadius: 90,
        backgroundColor: "rgba(234,179,8,0.10)",
    },
    cardContent: {
        flexDirection: "row",
        alignItems: "center",
    },
    textWrap: {
        flex: 1,
        paddingRight: 10,
    },
    badge: {
        alignSelf: "flex-start",
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        backgroundColor: "#FEF3C7",
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 20,
        marginBottom: 8,
    },
    badgeDark: {
        backgroundColor: "rgba(234,179,8,0.16)",
    },
    badgeText: {
        color: "#B45309",
        fontSize: 10,
        fontWeight: "800",
        letterSpacing: 1,
    },
    title: {
        fontSize: 18,
        fontWeight: "800",
        lineHeight: 23,
        letterSpacing: -0.3,
    },
    subtitle: {
        fontSize: 12,
        marginTop: 6,
        lineHeight: 17,
    },
    ctaRow: {
        flexDirection: "row",
        marginTop: 12,
    },
    cta: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingHorizontal: 14,
        paddingVertical: 9,
        borderRadius: 12,
        // CTA shadow
        shadowColor: "#D97706",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 8,
        elevation: 4,
    },
    ctaText: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "800",
        letterSpacing: 0.3,
    },
    iconWrap: {
        alignItems: "center",
        justifyContent: "center",
    },
    iconGradientRing: {
        width: 70,
        height: 70,
        borderRadius: 35,
        alignItems: "center",
        justifyContent: "center",
        // Glow
        shadowColor: "#F59E0B",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 6,
    },
    iconCircle: {
        width: 58,
        height: 58,
        borderRadius: 29,
        alignItems: "center",
        justifyContent: "center",
    },
});