import { useEffect, useState } from "react";
import {
    AccessibilityInfo,
    Animated,
    Easing,
    StyleSheet,
    useWindowDimensions,
    View,
} from "react-native";
import * as SplashScreen from "expo-splash-screen";

const CANVAS_W = 750;
const CANVAS_H = 700; 

const P = {
    frame: { src: require("../assets/frame.png"), x: 70, y: 55, w: 611, h: 366 },
    stroke: { src: require("../assets/one-stroke.png"), x: 382, y: 183, w: 142, h: 188 },
    pin: { src: require("../assets/pin.png"), x: 299, y: 100, w: 151, h: 216 },
};

const PROPS = [
    { src: require("../assets/prop-1.png"), x: 0, y: 0, w: 241, h: 99, dx: -1, dy: -1 },
    { src: require("../assets/prop-2.png"), x: 508, y: 0, w: 242, h: 98, dx: 1, dy: -1 },
    { src: require("../assets/prop-3.png"), x: 31, y: 200, w: 185, h: 90, dx: -1, dy: 1 },
    { src: require("../assets/prop-4.png"), x: 534, y: 200, w: 186, h: 90, dx: 1, dy: 1 },
];

const GOLD = "#F5B800";
const DARK = "#1A1A1A";
const TEXT_TOP = 455; // drone keezha VONE text top (canvas units)

export default function AnimatedSplash({ ready = true, onFinish }) {
    const { width: W, height: H } = useWindowDimensions();
    const S = Math.min(W * 0.78, 320);
    const k = S / CANVAS_W;
    const stageH = CANVAS_H * k;
    const box = (p) => ({
        position: "absolute",
        left: p.x * k,
        top: p.y * k,
        width: p.w * k,
        height: p.h * k,
    });
    const frameStart = (Math.max(W, H) * 1.4) / (P.frame.w * k);

    const [frameScale] = useState(() => new Animated.Value(frameStart));
    const [frameOpacity] = useState(() => new Animated.Value(0));
    const [props] = useState(() => PROPS.map(() => new Animated.Value(0)));
    const [spin] = useState(() => new Animated.Value(0));
    const [stroke] = useState(() => new Animated.Value(0));
    const [snap] = useState(() => new Animated.Value(0));
    const [pinDrop] = useState(() => new Animated.Value(-H * 0.6));
    const [pinOpacity] = useState(() => new Animated.Value(0));
    const [pulse] = useState(() => new Animated.Value(0));
    const [textV] = useState(() => new Animated.Value(0));
    const [textOne] = useState(() => new Animated.Value(0));
    const [fade] = useState(() => new Animated.Value(1));

    const [introDone, setIntroDone] = useState(false);

    useEffect(() => {
        let cancelled = false;
        AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
            if (cancelled) return;
            if (reduce) {
                frameScale.setValue(1);
                frameOpacity.setValue(1);
                props.forEach((v) => v.setValue(1));
                stroke.setValue(1);
                pinDrop.setValue(0);
                pinOpacity.setValue(1);
                textV.setValue(1);
                textOne.setValue(1);
                setIntroDone(true);
                return;
            }

            Animated.timing(spin, {
                toValue: 1,
                duration: 1400,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }).start();

            Animated.sequence([
                // 1) drone V: full screen la irundhu centre ku zoom
                Animated.parallel([
                    Animated.timing(frameOpacity, { toValue: 1, duration: 250, useNativeDriver: true }),
                    Animated.timing(frameScale, {
                        toValue: 1,
                        duration: 900,
                        easing: Easing.out(Easing.cubic),
                        useNativeDriver: true,
                    }),
                ]),
                // 2) propellers
                Animated.stagger(
                    70,
                    props.map((v) =>
                        Animated.spring(v, { toValue: 1, friction: 6, tension: 70, useNativeDriver: true }),
                    ),
                ),
                // 3) "1" thaniya vandhu attach
                Animated.spring(stroke, { toValue: 1, friction: 7, tension: 55, useNativeDriver: true }),
                Animated.sequence([
                    Animated.timing(snap, { toValue: 1, duration: 90, useNativeDriver: true }),
                    Animated.timing(snap, { toValue: 0, duration: 160, useNativeDriver: true }),
                ]),
                // 4) pin drop + pulse
                Animated.parallel([
                    Animated.timing(pinOpacity, { toValue: 1, duration: 150, useNativeDriver: true }),
                    Animated.spring(pinDrop, { toValue: 0, friction: 4, tension: 60, useNativeDriver: true }),
                ]),
                Animated.timing(pulse, {
                    toValue: 1,
                    duration: 550,
                    easing: Easing.out(Easing.quad),
                    useNativeDriver: true,
                }),
                // 5) VONE: V left la irundhu, ONE right la irundhu
                Animated.spring(textV, { toValue: 1, friction: 6, tension: 70, useNativeDriver: true }),
                Animated.spring(textOne, { toValue: 1, friction: 6, tension: 70, useNativeDriver: true }),
            ]).start(({ finished }) => finished && setIntroDone(true));
        });

        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // intro mudinju app ready aanadhum fade out
    useEffect(() => {
        if (!introDone || !ready) return;
        const t = setTimeout(() => {
            Animated.timing(fade, { toValue: 0, duration: 350, useNativeDriver: true }).start(() => onFinish?.());
        }, 500);
        return () => clearTimeout(t);
    }, [introDone, ready, fade, onFinish]);

    const pinCx = (P.pin.x + P.pin.w / 2) * k;
    const pinCy = (P.pin.y + P.pin.w / 2) * k;
    const ring = P.pin.w * k * 0.9;
    const fontSize = 190 * k;

    return (
        <Animated.View
            style={[StyleSheet.absoluteFill, styles.root, { opacity: fade }]}
            onLayout={() => SplashScreen.hideAsync().catch(() => { })}
            pointerEvents={introDone && ready ? "none" : "auto"}
        >
            <View style={{ width: S, height: stageH }}>
                {/* propellers */}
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
                                    { translateX: props[i].interpolate({ inputRange: [0, 1], outputRange: [p.dx * W * 0.6, 0] }) },
                                    { translateY: props[i].interpolate({ inputRange: [0, 1], outputRange: [p.dy * H * 0.35, 0] }) },
                                    { rotate: spin.interpolate({ inputRange: [0, 1], outputRange: [`${p.dx * -720}deg`, "0deg"] }) },
                                ],
                            },
                        ]}
                    />
                ))}

                {/* drone V */}
                <Animated.Image
                    source={P.frame.src}
                    resizeMode="contain"
                    style={[box(P.frame), { opacity: frameOpacity, transform: [{ scale: frameScale }] }]}
                />

                {/* "1" stroke */}
                <Animated.Image
                    source={P.stroke.src}
                    resizeMode="contain"
                    style={[
                        box(P.stroke),
                        {
                            opacity: stroke,
                            transform: [
                                { translateX: stroke.interpolate({ inputRange: [0, 1], outputRange: [W, 0] }) },
                                { rotate: stroke.interpolate({ inputRange: [0, 1], outputRange: ["25deg", "0deg"] }) },
                                { scale: snap.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] }) },
                            ],
                        },
                    ]}
                />

                {/* pulse ring */}
                <Animated.View
                    pointerEvents="none"
                    style={[
                        styles.pulse,
                        {
                            left: pinCx - ring / 2,
                            top: pinCy - ring / 2,
                            width: ring,
                            height: ring,
                            borderRadius: ring,
                            opacity: pulse.interpolate({ inputRange: [0, 0.1, 1], outputRange: [0, 0.8, 0] }),
                            transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1.9] }) }],
                        },
                    ]}
                />

                {/* pin */}
                <Animated.Image
                    source={P.pin.src}
                    resizeMode="contain"
                    style={[box(P.pin), { opacity: pinOpacity, transform: [{ translateY: pinDrop }] }]}
                />

                {/* VONE – stage View KULLA irukkanum */}
                <View style={[styles.wordRow, { top: TEXT_TOP * k }]}>
                    <Animated.Text
                        style={[
                            styles.word,
                            { fontSize, lineHeight: fontSize * 1.15, color: GOLD },
                            {
                                opacity: textV,
                                transform: [{ translateX: textV.interpolate({ inputRange: [0, 1], outputRange: [-W * 0.6, 0] }) }],
                            },
                        ]}
                    >
                        V
                    </Animated.Text>
                    <Animated.Text
                        style={[
                            styles.word,
                            { fontSize, lineHeight: fontSize * 1.15, color: DARK },
                            {
                                opacity: textOne,
                                transform: [{ translateX: textOne.interpolate({ inputRange: [0, 1], outputRange: [W * 0.6, 0] }) }],
                            },
                        ]}
                    >
                        ONE
                    </Animated.Text>
                </View>
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    root: {
        backgroundColor: "#FFFFFF",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        elevation: 1000,
    },
    pulse: { position: "absolute", borderWidth: 3, borderColor: GOLD },
    wordRow: { position: "absolute", left: 0, right: 0, flexDirection: "row", justifyContent: "center" },
    word: { fontWeight: "900", letterSpacing: 2, includeFontPadding: false },
});