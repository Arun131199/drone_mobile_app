import React, { useEffect, useRef, useState } from "react";
import {
    View,
    Image,
    Text,
    StyleSheet,
    Animated,
    Easing,
    AccessibilityInfo,
    useWindowDimensions,
    Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import Constants from "expo-constants";

const COLORS = {
    background: "#FAFAFA",
    gradientTop: "#FFFFFF",
    gradientBottom: "#F4F4F5",
    dark: "#0F1115",
    gold: "#C9A24D",
    muted: "#8A8D94",
    subtle: "#B8BBC2",
};

export default function SplashScreen({ onFinish, ready = true }) {
    const { width, height } = useWindowDimensions();

    const compact = height < 650;
    const logoSize = Math.min(width * 0.38, compact ? 120 : 160);

    const [reduceMotion, setReduceMotion] = useState(null);
    const [introFinished, setIntroFinished] = useState(false);

    // Staggered animation values
    const logoReveal = useRef(new Animated.Value(0)).current;
    const textReveal = useRef(new Animated.Value(0)).current;
    const accentReveal = useRef(new Animated.Value(0)).current;
    const screenOpacity = useRef(new Animated.Value(1)).current;

    const finishRef = useRef(onFinish);
    const completedRef = useRef(false);

    useEffect(() => {
        finishRef.current = onFinish;
    }, [onFinish]);

    useEffect(() => {
        let active = true;

        AccessibilityInfo.isReduceMotionEnabled()
            .then((enabled) => {
                if (active) setReduceMotion(enabled);
            })
            .catch(() => {
                if (active) setReduceMotion(true);
            });

        const subscription = AccessibilityInfo.addEventListener(
            "reduceMotionChanged",
            (enabled) => {
                if (active) setReduceMotion(enabled);
            }
        );

        return () => {
            active = false;
            subscription.remove();
        };
    }, []);

    useEffect(() => {
        if (reduceMotion === null) return;

        let active = true;

        const duration = (ms) => (reduceMotion ? 0 : ms);

        // Professional staggered entrance
        const animation = Animated.sequence([
            // 1. Logo reveals first
            Animated.timing(logoReveal, {
                toValue: 1,
                duration: duration(700),
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
            // 2. Accent line expands
            Animated.timing(accentReveal, {
                toValue: 1,
                duration: duration(450),
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
            // 3. Text fades in
            Animated.timing(textReveal, {
                toValue: 1,
                duration: duration(550),
                easing: Easing.out(Easing.quad),
                useNativeDriver: true,
            }),
            // 4. Hold
            Animated.delay(reduceMotion ? 350 : 850),
        ]);

        animation.start(({ finished }) => {
            if (finished && active) {
                setIntroFinished(true);
            }
        });

        return () => {
            active = false;
            animation.stop();
        };
    }, [reduceMotion, logoReveal, accentReveal, textReveal]);

    useEffect(() => {
        if (
            !introFinished ||
            !ready ||
            typeof onFinish !== "function" ||
            completedRef.current
        ) {
            return;
        }

        let active = true;

        const exitAnimation = Animated.timing(screenOpacity, {
            toValue: 0,
            duration: reduceMotion ? 0 : 320,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
        });

        exitAnimation.start(({ finished }) => {
            if (finished && active && !completedRef.current) {
                completedRef.current = true;
                finishRef.current?.();
            }
        });

        return () => {
            active = false;
            exitAnimation.stop();
        };
    }, [introFinished, ready, onFinish, reduceMotion, screenOpacity]);

    const version = Constants.expoConfig?.version;

    // Logo: subtle scale + fade
    const logoScale = logoReveal.interpolate({
        inputRange: [0, 1],
        outputRange: [reduceMotion ? 1 : 0.94, 1],
    });

    // Accent line: horizontal expand
    const accentScaleX = accentReveal.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 1],
    });

    // Text: slight upward slide + fade
    const textTranslateY = textReveal.interpolate({
        inputRange: [0, 1],
        outputRange: [reduceMotion ? 0 : 10, 0],
    });

    return (
        <Animated.View
            style={[styles.container, { opacity: screenOpacity }]}
        >
            <StatusBar style="dark" />

            {/* Subtle vertical gradient for depth */}
            <LinearGradient
                colors={[COLORS.gradientTop, COLORS.gradientBottom]}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={StyleSheet.absoluteFillObject}
            />

            <SafeAreaView style={styles.safeArea}>
                {/* Top: minimal brand tag */}
                <Animated.View
                    style={[
                        styles.topBar,
                        { opacity: textReveal },
                    ]}
                >
                    <View style={styles.topAccent} />
                    <Text style={styles.topText}>EST. 2024</Text>
                </Animated.View>

                {/* Main centered content */}
                <View style={styles.main}>
                    <Animated.View
                        style={[
                            styles.brandContent,
                            {
                                opacity: logoReveal,
                                transform: [{ scale: logoScale }],
                            },
                        ]}
                    >
                        <Image
                            source={require("../assets/logo.png")}
                            resizeMode="contain"
                            accessible={false}
                            style={{
                                width: logoSize,
                                height: logoSize,
                            }}
                        />
                    </Animated.View>

                    {/* Accent divider line */}
                    <Animated.View
                        style={[
                            styles.accentLine,
                            {
                                transform: [{ scaleX: accentScaleX }],
                                opacity: accentReveal,
                            },
                        ]}
                    />

                    {/* Brand name + tagline */}
                    <Animated.View
                        style={[
                            styles.textBlock,
                            {
                                opacity: textReveal,
                                transform: [{ translateY: textTranslateY }],
                            },
                        ]}
                    >
                        <Text
                            accessibilityRole="header"
                            style={[
                                styles.brandName,
                                {
                                    fontSize: width < 360 ? 20 : 24,
                                },
                            ]}
                        >
                            VAYURATHA
                        </Text>

                        <Text style={styles.tagline}>
                            DRONE TRAINING & CERTIFICATION
                        </Text>
                    </Animated.View>
                </View>

                {/* Bottom: professional footer */}
                <Animated.View
                    style={[
                        styles.footer,
                        { opacity: textReveal },
                    ]}
                >
                    <View style={styles.footerRule} />

                    <View style={styles.footerBottom}>
                        <Text style={styles.footerCopyright}>
                            © {new Date().getFullYear()} VAYURATHA
                        </Text>

                        {version ? (
                            <Text style={styles.version}>
                                v{version}
                            </Text>
                        ) : null}
                    </View>
                </Animated.View>
            </SafeAreaView>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    safeArea: {
        flex: 1,
        paddingHorizontal: 32,
    },

    /* ---------- Top Bar ---------- */
    topBar: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingTop: 16,
        gap: 8,
    },
    topAccent: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: COLORS.gold,
    },
    topText: {
        fontSize: 9,
        fontWeight: "600",
        letterSpacing: 3,
        color: COLORS.subtle,
    },

    /* ---------- Main ---------- */
    main: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    brandContent: {
        alignItems: "center",
        justifyContent: "center",
    },

    accentLine: {
        width: 56,
        height: 1.5,
        marginTop: 32,
        marginBottom: 28,
        borderRadius: 1,
        backgroundColor: COLORS.gold,
    },

    textBlock: {
        alignItems: "center",
        maxWidth: 340,
    },
    
    brandName: {
        color: COLORS.dark,
        fontWeight: "700",
        letterSpacing: 6,
        textAlign: "center",
        ...Platform.select({
            ios: {
                fontFamily: "System",
            },
            android: {
                fontFamily: "sans-serif-medium",
            },
        }),
    },

    tagline: {
        marginTop: 14,
        color: COLORS.muted,
        fontSize: 10,
        fontWeight: "500",
        letterSpacing: 2.5,
        textAlign: "center",
    },

    footer: {
        paddingBottom: 24,
        width: "100%",
        maxWidth: 480,
        alignSelf: "center",
    },
    footerRule: {
        height: 1,
        backgroundColor: "rgba(15,17,21,0.06)",
        marginBottom: 14,
    },
    footerBottom: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    footerCopyright: {
        color: COLORS.muted,
        fontSize: 9,
        fontWeight: "500",
        letterSpacing: 1.5,
    },
    version: {
        color: COLORS.muted,
        fontSize: 10,
        letterSpacing: 0.6,
    },
});