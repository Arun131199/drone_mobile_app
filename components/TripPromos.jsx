import { useCallback, useEffect, useRef, useState } from "react";
import { Image, Linking, ScrollView, StyleSheet, Text, View } from "react-native";
import { WebView } from "react-native-webview";
import { useNavigation } from "@react-navigation/native";
import TrackedTouchable from "./TrackedTouchable";
import { countPromo, getTripPromos } from "../service/promoApi";
import { navigateToTarget } from "../utils/pushTargets";
import { useTheme } from "../contexts/ThemeContext";

const SCREENS = { STORE: "Store", SERVICE: "Service", COURSES: "Courses", REFER: "ReferFriend" };
const GAP = 12;
const PHOTO_MS = 6000;
const MAX_DOTS = 8;

const escapeAttr = (value) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** Without loop it tells the app when the video has ended, or cannot play, so the next ad can come. */
const videoPage = (url, loop) => `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width, initial-scale=1">
<style>html,body{margin:0;height:100%;background:#000}video{width:100%;height:100%;object-fit:cover}</style></head>
<body><video autoplay muted playsinline ${loop ? "loop" : ""} src="${escapeAttr(url)}"></video>
<script>var v=document.querySelector("video"),done=function(){window.ReactNativeWebView.postMessage("end")};v.onended=done;v.onerror=done</script></body></html>`;

/** One ad. Only the ad on screen plays its video, so nothing is downloaded for the others. */
function PromoCard({ promo, width, playing, loop, onEnd, onFail }) {
    const navigation = useNavigation();
    const { colors } = useTheme();
    const canOpen = promo.target === "LINK" || Boolean(SCREENS[promo.target]);

    const press = () => {
        countPromo(promo.id, "tap").catch(() => { });
        if (promo.target === "LINK") Linking.openURL(promo.linkUrl).catch(() => { });
        else navigateToTarget(navigation, SCREENS[promo.target]);
    };

    return (
        <TrackedTouchable
            trackName="trip_promo_tap"
            trackParams={{ promo_id: promo.id }}
            activeOpacity={0.85}
            disabled={!canOpen}
            onPress={press}
            accessibilityRole={canOpen ? "button" : undefined}
            accessibilityLabel={`${promo.label}. ${promo.title}`}
            style={[styles.card, { width, backgroundColor: colors.card, borderColor: colors.border }]}
        >
            <View style={styles.media} pointerEvents="none">
                {!promo.video ? (
                    <Image source={{ uri: promo.mediaUrl }} style={styles.fill} resizeMode="cover" onError={onFail} />
                ) : playing ? (
                    <WebView
                        source={{ html: videoPage(promo.mediaUrl, loop) }}
                        originWhitelist={["*"]}
                        allowsInlineMediaPlayback
                        mediaPlaybackRequiresUserAction={false}
                        scrollEnabled={false}
                        onMessage={onEnd}
                        style={styles.video}
                    />
                ) : null}
            </View>
            <View style={styles.row}>
                <View style={styles.words}>
                    <Text style={[styles.label, { color: colors.textSecondary }]} numberOfLines={1}>{promo.label}</Text>
                    <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>{promo.title}</Text>
                </View>
                {canOpen && (
                    <View style={styles.button}>
                        <Text style={styles.buttonText}>{promo.buttonText}</Text>
                    </View>
                )}
            </View>
        </TrackedTouchable>
    );
}

/**
 * Every running ad from Dashboard > Ads, one at a time: a photo stays PHOTO_MS, a video plays to its end, then the next one
 * slides in, until the customer swipes. `open` is true once the sheet is up: only then ads play and count as seen.
 */
export default function TripPromos({ open }) {
    const [promos, setPromos] = useState([]);
    const [width, setWidth] = useState(0);
    const [index, setIndex] = useState(0);
    const [touched, setTouched] = useState(false);
    const seen = useRef(new Set());
    const scroll = useRef(null);

    useEffect(() => {
        let active = true;
        getTripPromos()
            .then((list) => active && setPromos(list.filter((p) => p.mediaUrl?.startsWith("https://"))))
            .catch(() => { }); // no ad is better than an error here
        return () => {
            active = false;
        };
    }, []);

    const count = promos.length;
    const at = Math.min(index, count - 1);
    const current = promos[at];
    const step = width + GAP;

    const next = useCallback(() => {
        if (count > 1 && !touched) scroll.current?.scrollTo({ x: ((at + 1) % count) * step, animated: true });
    }, [count, touched, at, step]);

    useEffect(() => {
        if (!open || !current || seen.current.has(current.id)) return;
        seen.current.add(current.id);
        countPromo(current.id, "seen").catch(() => { });
    }, [open, current]);

    useEffect(() => {
        if (!open || !current || current.video) return undefined;
        const timer = setTimeout(next, PHOTO_MS);
        return () => clearTimeout(timer);
    }, [open, current, next]);

    if (count === 0) return null;

    return (
        <View style={styles.box} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
            {width > 0 && (
                <ScrollView
                    ref={scroll}
                    horizontal
                    scrollEnabled={count > 1}
                    showsHorizontalScrollIndicator={false}
                    snapToInterval={step}
                    decelerationRate="fast"
                    disableIntervalMomentum
                    contentContainerStyle={{ gap: GAP }}
                    onScrollBeginDrag={() => setTouched(true)}
                    onScroll={(e) => setIndex(Math.max(0, Math.round(e.nativeEvent.contentOffset.x / step)))}
                    scrollEventThrottle={50}
                >
                    {promos.map((p, i) => (
                        <PromoCard
                            key={p.id}
                            promo={p}
                            width={width}
                            playing={open && i === at}
                            loop={count === 1 || touched}
                            onEnd={next}
                            onFail={() => setPromos((list) => list.filter((x) => x.id !== p.id))}
                        />
                    ))}
                </ScrollView>
            )}
            {count > 1 && (
                <View style={styles.dots} accessible accessibilityLabel={`Ad ${at + 1} of ${count}`}>
                    {count <= MAX_DOTS
                        ? promos.map((p, i) => <View key={p.id} style={[styles.dot, i === at && styles.dotOn]} />)
                        : <Text style={styles.number}>{at + 1} / {count}</Text>}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    box: { marginBottom: 18 },
    dots: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 10 },
    dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#CBD5E1" },
    dotOn: { width: 18, backgroundColor: "#A16207" },
    number: { fontSize: 12, color: "#64748B", fontVariant: ["tabular-nums"] },
    card: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
    media: { width: "100%", aspectRatio: 16 / 9, backgroundColor: "#000000" },
    fill: { width: "100%", height: "100%" },
    video: { flex: 1, backgroundColor: "#000000" },
    row: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 14, paddingVertical: 12 },
    words: { flex: 1 },
    label: { fontSize: 11.5 },
    title: { fontSize: 15, fontWeight: "700", marginTop: 1 },
    button: { backgroundColor: "#EAB308", borderRadius: 9, paddingHorizontal: 14, paddingVertical: 11 },
    buttonText: { color: "#1F1700", fontSize: 13.5, fontWeight: "700" },
});
