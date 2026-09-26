import React, { useEffect, useRef, useState } from "react";
import {
    View,
    Image,
    Text,
    StyleSheet,
    Animated,
    Easing,
    AccessibilityInfo,
    ActivityIndicator,
    useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import Constants from "expo-constants";

const COLORS = {
    background: "#101113",
    surface: "#191B1F",
    gold: "#EAB54D",
    white: "#F5F3EE",
    muted: "#999BA2",
};

export default function SplashScreen({
    onFinish,
    ready = true,
}) {
    const { width, height } = useWindowDimensions();

    const compact = height < 650;
    const logoSize = Math.min(width * 0.36, compact ? 120 : 156);

    const [reduceMotion, setReduceMotion] = useState(null);
    const [introFinished, setIntroFinished] = useState(false);

    const reveal = useRef(new Animated.Value(0)).current;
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

        const animation = Animated.sequence([
            Animated.timing(reveal, {
                toValue: 1,
                duration: reduceMotion ? 0 : 750,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
            Animated.delay(reduceMotion ? 350 : 650),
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
    }, [reduceMotion, reveal]);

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
            duration: reduceMotion ? 0 : 220,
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
    }, [
        introFinished,
        ready,
        onFinish,
        reduceMotion,
        screenOpacity,
    ]);

    const version = Constants.expoConfig?.version;

    const translateY = reveal.interpolate({
        inputRange: [0, 1],
        outputRange: [reduceMotion ? 0 : 18, 0],
    });

    const scale = reveal.interpolate({
        inputRange: [0, 1],
        outputRange: [reduceMotion ? 1 : 0.96, 1],
    });

    return (
        <Animated.View
            style={[
                styles.container,
                { opacity: screenOpacity },
            ]}
        >
            <StatusBar style="light" />

            <LinearGradient
                colors={["#202127", "#121316", "#101113"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFillObject}
            />

            <View
                pointerEvents="none"
                accessible={false}
                style={styles.backgroundArtwork}
            >
                <View style={styles.outerOrbit} />
                <View style={styles.innerOrbit} />

                <LinearGradient
                    colors={[
                        "rgba(234,181,77,0)",
                        "rgba(234,181,77,0.16)",
                        "rgba(234,181,77,0)",
                    ]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.lightBeam}
                />
            </View>

            <SafeAreaView style={styles.safeArea}>
                <View style={styles.header}>
                    <View style={styles.brandMark} />

                    <Text style={styles.headerText}>
                        VAYURATHA
                    </Text>
                </View>

                <View style={styles.main}>
                    <Animated.View
                        style={[
                            styles.brandContent,
                            {
                                opacity: reveal,
                                transform: [
                                    { translateY },
                                    { scale },
                                ],
                            },
                        ]}
                    >
                        <View
                            style={[
                                styles.logoFrame,
                                {
                                    width: logoSize + 44,
                                    height: logoSize + 44,
                                    borderRadius: 38,
                                },
                            ]}
                        >
                            <LinearGradient
                                colors={["#282A2F", "#191A1E"]}
                                style={[
                                    StyleSheet.absoluteFillObject,
                                    { borderRadius: 37 },
                                ]}
                            />

                            <Image
                                source={require("../assets/logo.png")}
                                resizeMode="contain"
                                accessible={false}
                                style={{
                                    width: logoSize,
                                    height: logoSize,
                                }}
                            />

                            <View style={styles.logoUnderline} />
                        </View>

                        <Text
                            accessibilityRole="header"
                            style={[
                                styles.brandName,
                                {
                                    fontSize: width < 360 ? 25 : 30,
                                    marginTop: compact ? 24 : 34,
                                },
                            ]}
                        >
                            VAYURATHA
                        </Text>

                        <View style={styles.divider} />

                        <Text style={styles.headline}>
                            Taking flight.
                            {"\n"}
                            <Text style={styles.headlineAccent}>
                                Defining tomorrow.
                            </Text>
                        </Text>

                        <Text style={styles.description}>
                            Drone Training & Certification
                        </Text>
                    </Animated.View>
                </View>

                <View style={styles.footer}>
                    <View
                        accessible
                        accessibilityLabel="Opening Vayuratha"
                        style={styles.loadingRow}
                    >
                        {reduceMotion === false ? (
                            <ActivityIndicator
                                size="small"
                                color={COLORS.gold}
                                accessible={false}
                            />
                        ) : (
                            <View style={styles.loadingDot} />
                        )}

                        <Text style={styles.loadingText}>
                            Opening your experience
                        </Text>
                    </View>

                    <View style={styles.footerRule} />

                    <View style={styles.footerBottom}>
                        <Text style={styles.footerBrand}>
                            VAYURATHA
                        </Text>

                        {version ? (
                            <Text style={styles.version}>
                                v{version}
                            </Text>
                        ) : null}
                    </View>
                </View>
            </SafeAreaView>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        overflow: "hidden",
    },
    safeArea: {
        flex: 1,
        paddingHorizontal: 28,
    },
    backgroundArtwork: {
        ...StyleSheet.absoluteFillObject,
        overflow: "hidden",
    },
    outerOrbit: {
        position: "absolute",
        width: 520,
        height: 520,
        borderRadius: 260,
        borderWidth: 1,
        borderColor: "rgba(234,181,77,0.07)",
        top: -310,
        right: -230,
    },
    innerOrbit: {
        position: "absolute",
        width: 390,
        height: 390,
        borderRadius: 195,
        borderWidth: 1,
        borderColor: "rgba(234,181,77,0.05)",
        bottom: -250,
        left: -210,
    },
    lightBeam: {
        position: "absolute",
        width: 1,
        height: 480,
        top: -170,
        right: 75,
        transform: [{ rotate: "34deg" }],
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        paddingTop: 20,
        gap: 9,
    },
    brandMark: {
        width: 5,
        height: 16,
        borderRadius: 2,
        backgroundColor: COLORS.gold,
    },
    headerText: {
        fontSize: 10,
        fontWeight: "600",
        letterSpacing: 3,
        color: "#B9B8B4",
    },
    main: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingVertical: 24,
    },
    brandContent: {
        width: "100%",
        maxWidth: 420,
        alignItems: "center",
    },
    logoFrame: {
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: "rgba(234,181,77,0.22)",
        backgroundColor: COLORS.surface,
        shadowColor: "#000000",
        shadowOffset: { width: 0, height: 14 },
        shadowOpacity: 0.24,
        shadowRadius: 24,
        elevation: 8,
    },
    logoUnderline: {
        position: "absolute",
        bottom: -1,
        width: 40,
        height: 2,
        borderRadius: 1,
        backgroundColor: COLORS.gold,
    },
    brandName: {
        color: COLORS.white,
        fontWeight: "700",
        letterSpacing: 4,
        textAlign: "center",
    },
    divider: {
        width: 32,
        height: 1,
        marginTop: 22,
        marginBottom: 22,
        backgroundColor: "rgba(234,181,77,0.6)",
    },
    headline: {
        color: COLORS.white,
        fontSize: 22,
        lineHeight: 32,
        fontWeight: "400",
        textAlign: "center",
    },
    headlineAccent: {
        color: COLORS.gold,
    },
    description: {
        marginTop: 15,
        color: COLORS.muted,
        fontSize: 12,
        lineHeight: 20,
        letterSpacing: 0.5,
        textAlign: "center",
    },
    footer: {
        paddingBottom: 18,
        width: "100%",
        maxWidth: 480,
        alignSelf: "center",
    },
    loadingRow: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 10,
        minHeight: 24,
        marginBottom: 24,
    },
    loadingDot: {
        width: 5,
        height: 5,
        borderRadius: 3,
        backgroundColor: COLORS.gold,
    },
    loadingText: {
        color: "#AEAFB4",
        fontSize: 11,
        letterSpacing: 0.4,
    },
    footerRule: {
        height: 1,
        backgroundColor: "rgba(255,255,255,0.07)",
        marginBottom: 16,
    },
    footerBottom: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    footerBrand: {
        color: "#767981",
        fontSize: 9,
        fontWeight: "600",
        letterSpacing: 2,
    },
    version: {
        color: "#767981",
        fontSize: 10,
        letterSpacing: 0.6,
    },
});