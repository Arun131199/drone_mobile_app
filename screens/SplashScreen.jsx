import { useEffect, useState } from "react";
import {
    AccessibilityInfo,
    Animated,
    Easing,
    Platform,
    StatusBar,
    StyleSheet,
    Text,
    useWindowDimensions,
    View,
} from "react-native";
import * as SplashScreen from "expo-splash-screen";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

// The VONE logo is built from its pieces on a 750 x 700 canvas, then scaled to fit
const CANVAS_W = 750;
const LOGO_H = 612; // canvas height used by the drone V + the VONE word under it

const PIECES = {
    frame: { src: require("../assets/frame.png"), x: 70, y: 55, w: 611, h: 366 },
    stroke: { src: require("../assets/one-stroke.png"), x: 382, y: 183, w: 142, h: 188 },
    pin: { src: require("../assets/pin.png"), x: 299, y: 100, w: 151, h: 216 },
};

const PROPS = [
    { src: require("../assets/prop-1.png"), x: 0, y: 0, w: 241, h: 99 },
    { src: require("../assets/prop-2.png"), x: 508, y: 0, w: 242, h: 98 },
    { src: require("../assets/prop-3.png"), x: 31, y: 200, w: 185, h: 90 },
    { src: require("../assets/prop-4.png"), x: 534, y: 200, w: 186, h: 90 },
];

const CLOUDS = [
    { src: require("../assets/splash_screen/cloud_1.png"), w: 210, top: 0.09, side: "left", offset: -60, drift: 9000 },
    { src: require("../assets/splash_screen/cloud_2.png"), w: 190, top: 0.4, side: "right", offset: -70, drift: 11000 },
    { src: require("../assets/splash_screen/cloud_3.png"), w: 240, top: 0.74, side: "left", offset: -80, drift: 13000 },
];

const GOLD = "#F5B800";
const GOLD_TEXT = "#C99400";
const DARK = "#1A1A1A";
const BROWN = "#6B5A2A";
// Roboto is the Android system font; iOS falls back to its own system font
const WORD_FONT = Platform.select({ android: "Roboto", default: undefined });

export default function AnimatedSplash({ ready = true, onFinish }) {
    const { width: W, height: H } = useWindowDimensions();
    const logoW = Math.min(W * 0.64, 260);
    const k = logoW / CANVAS_W;
    const box = (p) => ({ position: "absolute", left: p.x * k, top: p.y * k, width: p.w * k, height: p.h * k });
    const topInset = (Platform.OS === "android" ? StatusBar.currentHeight || 24 : 44) + 16;

    const [pill] = useState(() => new Animated.Value(0));
    const [props] = useState(() => PROPS.map(() => new Animated.Value(0)));
    const [frame] = useState(() => new Animated.Value(0));
    const [stroke] = useState(() => new Animated.Value(0));
    const [pin] = useState(() => new Animated.Value(0));
    const [word] = useState(() => new Animated.Value(0));
    const [tagline] = useState(() => new Animated.Value(0));
    const [card] = useState(() => new Animated.Value(0));
    const [drift] = useState(() => CLOUDS.map(() => new Animated.Value(0)));
    const [blink] = useState(() => new Animated.Value(0));
    const [fade] = useState(() => new Animated.Value(1));
    const [introDone, setIntroDone] = useState(false);

    useEffect(() => {
        let cancelled = false;
        const loops = [];

        AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
            if (cancelled) return;
            if (reduce) {
                [pill, frame, stroke, pin, word, tagline, card, ...props].forEach((v) => v.setValue(1));
                setIntroDone(true);
                return;
            }

            // gentle background motion
            drift.forEach((v, i) => {
                const loop = Animated.loop(
                    Animated.sequence([
                        Animated.timing(v, { toValue: 1, duration: CLOUDS[i].drift, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
                        Animated.timing(v, { toValue: 0, duration: CLOUDS[i].drift, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
                    ]),
                );
                loops.push(loop);
                loop.start();
            });
            const dots = Animated.loop(
                Animated.timing(blink, { toValue: 1, duration: 1200, easing: Easing.linear, useNativeDriver: true }),
            );
            loops.push(dots);
            dots.start();

            Animated.sequence([
                Animated.parallel([
                    Animated.timing(pill, { toValue: 1, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
                    Animated.timing(frame, { toValue: 1, duration: 600, easing: Easing.out(Easing.back(1.4)), useNativeDriver: true }),
                ]),
                // propellers spin in one after another
                Animated.stagger(70, props.map((v) => Animated.spring(v, { toValue: 1, friction: 6, tension: 70, useNativeDriver: true }))),
                Animated.spring(stroke, { toValue: 1, friction: 7, tension: 60, useNativeDriver: true }),
                Animated.spring(pin, { toValue: 1, friction: 4, tension: 60, useNativeDriver: true }),
                Animated.parallel([
                    Animated.timing(word, { toValue: 1, duration: 420, easing: Easing.out(Easing.back(1.6)), useNativeDriver: true }),
                    Animated.timing(tagline, { toValue: 1, duration: 520, delay: 120, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
                ]),
                Animated.timing(card, { toValue: 1, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
            ]).start(({ finished }) => finished && !cancelled && setIntroDone(true));
        });

        return () => {
            cancelled = true;
            loops.forEach((l) => l.stop());
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Once the intro has played and the app is ready, fade into the app
    useEffect(() => {
        if (!introDone || !ready) return;
        const t = setTimeout(() => {
            Animated.timing(fade, { toValue: 0, duration: 350, useNativeDriver: true }).start(() => onFinish?.());
        }, 450);
        return () => clearTimeout(t);
    }, [introDone, ready, fade, onFinish]);

    const rise = (v, from) => ({
        opacity: v,
        transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }],
    });
    const wordSize = 38 * (logoW / 240);

    return (
        <Animated.View
            style={[StyleSheet.absoluteFill, styles.root, { opacity: fade }]}
            onLayout={() => SplashScreen.hideAsync().catch(() => { })}
            pointerEvents={introDone && ready ? "none" : "auto"}
        >
            <LinearGradient colors={["#FFFBEF", "#FFF3CC", "#FFE08A"]} locations={[0, 0.45, 1]} style={StyleSheet.absoluteFill} />

            {CLOUDS.map((c, i) => (
                <Animated.Image
                    key={`cloud-${i}`}
                    source={c.src}
                    resizeMode="contain"
                    style={[
                        styles.cloud,
                        {
                            width: c.w,
                            height: c.w * (408 / 612),
                            top: H * c.top,
                            [c.side]: c.offset,
                            transform: [{ translateX: drift[i].interpolate({ inputRange: [0, 1], outputRange: [0, c.side === "left" ? 28 : -28] }) }],
                        },
                    ]}
                />
            ))}

            {/* Top pill */}
            <Animated.View style={[styles.pill, { top: topInset }, rise(pill, -20)]}>
                <View style={styles.pillIcon}>
                    <MaterialCommunityIcons name="quadcopter" size={18} color={DARK} />
                </View>
                <View>
                    <Text style={styles.pillTitle}>Buy · Learn · Fly</Text>
                    <Text style={styles.pillSub}>Drones, training & services</Text>
                </View>
            </Animated.View>

            {/* VONE logo + tagline */}
            <View style={styles.brand}>
                <View style={{ width: logoW, height: LOGO_H * k }}>
                    {PROPS.map((p, i) => (
                        <Animated.Image
                            key={`prop-${i}`}
                            source={p.src}
                            resizeMode="contain"
                            style={[
                                box(p),
                                {
                                    opacity: props[i],
                                    transform: [
                                        { rotate: props[i].interpolate({ inputRange: [0, 1], outputRange: ["-540deg", "0deg"] }) },
                                        { scale: props[i].interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) },
                                    ],
                                },
                            ]}
                        />
                    ))}
                    <Animated.Image
                        source={PIECES.frame.src}
                        resizeMode="contain"
                        style={[box(PIECES.frame), {
                            opacity: frame,
                            transform: [{ scale: frame.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }],
                        }]}
                    />
                    <Animated.Image
                        source={PIECES.stroke.src}
                        resizeMode="contain"
                        style={[box(PIECES.stroke), {
                            opacity: stroke,
                            transform: [
                                { translateX: stroke.interpolate({ inputRange: [0, 1], outputRange: [120, 0] }) },
                                { rotate: stroke.interpolate({ inputRange: [0, 1], outputRange: ["25deg", "0deg"] }) },
                            ],
                        }]}
                    />
                    <Animated.Image
                        source={PIECES.pin.src}
                        resizeMode="contain"
                        style={[box(PIECES.pin), {
                            opacity: pin,
                            transform: [{ translateY: pin.interpolate({ inputRange: [0, 1], outputRange: [-90, 0] }) }],
                        }]}
                    />
                    <Animated.View
                        style={[styles.wordRow, {
                            top: 444 * k,
                            opacity: word,
                            transform: [{ scale: word.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }],
                        }]}
                    >
                        <Text style={[styles.word, { fontSize: wordSize, color: GOLD }]}>V</Text>
                        <Text style={[styles.word, { fontSize: wordSize, color: DARK }]}>ONE</Text>
                    </Animated.View>
                </View>

                <Animated.View style={[styles.taglineBox, rise(tagline, 12)]}>
                    <Text style={styles.tagline}>
                        Drones, <Text style={{ color: GOLD_TEXT }}>Training</Text> & Services
                    </Text>
                    <Text style={styles.subTagline}>Fly higher with VONE</Text>
                </Animated.View>
            </View>

            {/* Bottom card */}
            <Animated.View style={[styles.trust, rise(card, 24)]}>
                <View style={styles.trustIcon}>
                    <Ionicons name="shield-checkmark-outline" size={20} color="#15803D" />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.trustTitle}>Your complete drone partner</Text>
                    <Text style={styles.trustSub}>Store · Pilot training · Aerial services</Text>
                </View>
            </Animated.View>

            {/* Loading dots */}
            <View style={styles.dots}>
                <View style={[styles.dot, styles.dotLong]} />
                {[0, 1].map((i) => (
                    <Animated.View
                        key={i}
                        style={[styles.dot, {
                            opacity: blink.interpolate({
                                inputRange: [0, 0.3 + i * 0.2, 0.6 + i * 0.2, 1],
                                outputRange: [0.35, 0.9, 0.35, 0.35],
                                extrapolate: "clamp",
                            }),
                        }]}
                    />
                ))}
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    root: {
        backgroundColor: "#FFFBEF",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        elevation: 1000,
    },
    cloud: { position: "absolute", opacity: 0.32 },
    pill: {
        position: "absolute",
        left: 20,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingVertical: 9,
        paddingLeft: 9,
        paddingRight: 14,
        borderRadius: 16,
        backgroundColor: "rgba(255,255,255,0.72)",
        shadowColor: "#B48200",
        shadowOpacity: 0.12,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
        elevation: 3,
    },
    pillIcon: {
        width: 30,
        height: 30,
        borderRadius: 10,
        backgroundColor: GOLD,
        alignItems: "center",
        justifyContent: "center",
    },
    pillTitle: { fontSize: 12.5, fontWeight: "700", color: DARK },
    pillSub: { fontSize: 10.5, color: "#8A6A10", marginTop: 1 },
    brand: { alignItems: "center", marginTop: -40 },
    wordRow: { position: "absolute", left: 0, right: 0, flexDirection: "row", justifyContent: "center" },
    word: { fontFamily: WORD_FONT, fontWeight: "700", letterSpacing: 5, includeFontPadding: false },
    taglineBox: { alignItems: "center", marginTop: 18 },
    tagline: { fontSize: 19, fontWeight: "700", color: DARK },
    subTagline: { fontSize: 13, color: BROWN, marginTop: 6 },
    trust: {
        position: "absolute",
        left: 20,
        right: 20,
        bottom: 62,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 13,
        paddingHorizontal: 14,
        borderRadius: 18,
        backgroundColor: "rgba(255,255,255,0.75)",
        shadowColor: "#B48200",
        shadowOpacity: 0.15,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
    },
    trustIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: "#DCFCE7",
        alignItems: "center",
        justifyContent: "center",
    },
    trustTitle: { fontSize: 14, fontWeight: "700", color: DARK },
    trustSub: { fontSize: 11.5, color: BROWN, marginTop: 2 },
    dots: { position: "absolute", bottom: 30, left: 0, right: 0, flexDirection: "row", justifyContent: "center", gap: 7 },
    dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: GOLD_TEXT, opacity: 0.35 },
    dotLong: { width: 22, opacity: 0.9 },
});
