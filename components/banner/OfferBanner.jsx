import { useCallback, useEffect, useState } from "react";
import { AppState, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useFocusEffect, useIsFocused, useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Clipboard from "expo-clipboard";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import TrackedTouchable from "../TrackedTouchable";
import { CLAIMED_COUPON_KEY } from "../WelcomeOfferPopup";
import { getHomeOffers } from "../../service/couponApi";
import { useTheme } from "../../contexts/ThemeContext";
import { rupees } from "../../utils/rpto";

const SIDE = 20;
const GAP = 12;

/** Where a tap goes, by what the coupon works on. */
const DESTINATIONS = { PRODUCT: "Store", SERVICE: "Service", COURSE: "Courses", RPC: "Courses" };

const two = (n) => String(n).padStart(2, "0");

const timeLeft = (seconds) => {
    const d = Math.floor(seconds / 86400);
    const h = Math.floor((seconds % 86400) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return d > 0 ? `${d}d ${two(h)}h` : `${two(h)}:${two(m)}:${two(seconds % 60)}`;
};

function Countdown({ endsAt, onEnd }) {
    const focused = useIsFocused();
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        if (!focused) return undefined;
        const tick = () => {
            setNow(Date.now());
            if (Date.now() >= endsAt) onEnd();
        };
        tick();
        const timer = setInterval(tick, 1000);
        return () => clearInterval(timer);
    }, [focused, endsAt, onEnd]);

    return (
        <Text style={styles.meta} numberOfLines={1}>
            Ends in <Text style={styles.time}>{timeLeft(Math.max(0, Math.floor((endsAt - now) / 1000)))}</Text>
        </Text>
    );
}

/** One coupon as a slim strip: a tap opens where it can be used, a tap on the code copies it. */
function OfferStrip({ offer, width, onEnd }) {
    const { colors } = useTheme();
    const navigation = useNavigation();
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!copied) return undefined;
        const timer = setTimeout(() => setCopied(false), 2000);
        return () => clearTimeout(timer);
    }, [copied]);

    const amount = offer.discountType === "PERCENT" ? `${Number(offer.discountValue)}%` : rupees(offer.discountValue);
    // staff often write the discount in the title already ("25% offer on RPC")
    const headline = offer.title.includes(amount) ? offer.title : `${amount} OFF · ${offer.title}`;
    const terms = [
        Number(offer.minAmount) > 0 && `On ${rupees(offer.minAmount)} or more`,
        Number(offer.maxDiscount) > 0 && `Up to ${rupees(offer.maxDiscount)} off`,
    ].filter(Boolean).join(" · ");
    const track = { coupon_code: offer.code };

    const copy = async () => {
        await Clipboard.setStringAsync(offer.code);
        setCopied(true);
        // the RPC payment screen fills this in
        if (offer.appliesTo?.includes("RPC")) AsyncStorage.setItem(CLAIMED_COUPON_KEY, offer.code).catch(() => { });
    };

    return (
        <TrackedTouchable
            trackName="home_offer_open"
            trackParams={track}
            style={[styles.strip, { width, backgroundColor: colors.card }]}
            onPress={() => navigation.navigate(DESTINATIONS[offer.appliesTo?.[0]] || "Store")}
            activeOpacity={0.8}
        >
            <LinearGradient colors={["#FCD34D", "#EAB308"]} style={styles.icon}>
                <Ionicons name="pricetag" size={20} color="#1A1A1A" />
            </LinearGradient>
            <View style={styles.details}>
                <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>{headline}</Text>
                {!!terms && <Text style={styles.meta} numberOfLines={1}>{terms}</Text>}
                <View style={styles.row}>
                    <TrackedTouchable
                        trackName="home_offer_copy"
                        trackParams={track}
                        style={styles.code}
                        onPress={copy}
                        activeOpacity={0.7}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel={copied ? "Code copied" : `Copy coupon code ${offer.code}`}
                    >
                        <Text style={[styles.codeText, copied && styles.copied]} numberOfLines={1}>
                            {copied ? "Copied" : offer.code}
                        </Text>
                        <Ionicons name={copied ? "checkmark" : "copy-outline"} size={12} color={copied ? "#15803D" : "#7C2D12"} />
                    </TrackedTouchable>
                    {offer.endsAt != null && <Countdown endsAt={offer.endsAt} onEnd={onEnd} />}
                </View>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
        </TrackedTouchable>
    );
}

/**
 * Coupons staff marked "Show on Home" in the dashboard. The server decides which ones this user can
 * still use; with none, nothing is shown. Loads again when Home opens, the app returns, or on pull to refresh.
 */
export default function OfferBanner({ userId, refreshing = false }) {
    const { width: screenWidth } = useWindowDimensions();
    const [offers, setOffers] = useState([]);

    const load = useCallback(() => {
        let cancelled = false;
        getHomeOffers()
            .then((list) => {
                if (cancelled) return;
                const now = Date.now();
                setOffers(list.map((o) => ({ ...o, endsAt: o.endsInSeconds == null ? null : now + o.endsInSeconds * 1000 })));
            })
            .catch(() => { }); // no banner is better than an error on Home
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [userId]); // another customer may have used other coupons

    useFocusEffect(
        useCallback(() => {
            let cancel = load();
            const sub = AppState.addEventListener("change", (state) => {
                if (state !== "active") return;
                cancel();
                cancel = load();
            });
            return () => {
                cancel();
                sub.remove();
            };
        }, [load]),
    );

    useEffect(() => (refreshing ? load() : undefined), [refreshing, load]);

    const removeEnded = useCallback(() => {
        setOffers((list) => list.filter((o) => o.endsAt == null || o.endsAt > Date.now()));
    }, []);

    if (offers.length === 0) return null;

    // with more than one, the next strip peeks in from the side
    const cardWidth = screenWidth - SIDE * 2 - (offers.length > 1 ? 24 : 0);

    return (
        <ScrollView
            horizontal
            scrollEnabled={offers.length > 1}
            showsHorizontalScrollIndicator={false}
            snapToInterval={cardWidth + GAP}
            decelerationRate="fast"
            style={styles.scroller}
            contentContainerStyle={styles.list}
        >
            {offers.map((offer) => (
                <OfferStrip
                    key={offer.couponId}
                    offer={offer}
                    width={cardWidth}
                    onEnd={removeEnded}
                />
            ))}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    scroller: { flexGrow: 0, marginBottom: 14 },
    list: { paddingHorizontal: SIDE, paddingVertical: 6, gap: GAP },
    strip: {
        flexDirection: "row",
        alignItems: "center",
        gap: 9,
        padding: 11,
        borderRadius: 18,
        borderWidth: 1.5,
        borderColor: "#FDE68A",
    },
    icon: { width: 42, height: 42, borderRadius: 13, alignItems: "center", justifyContent: "center" },
    details: { flex: 1 },
    title: { fontSize: 14, lineHeight: 19, fontWeight: "800" },
    // a long code moves the time to its own line instead of being cut
    row: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: 6, rowGap: 3, marginTop: 4 },
    meta: { fontSize: 12, color: "#4B5563" },
    time: { fontWeight: "800", color: "#B91C1C", fontVariant: ["tabular-nums"] },
    code: {
        flexDirection: "row",
        alignItems: "center",
        gap: 3,
        maxWidth: "100%",
        paddingHorizontal: 6,
        paddingVertical: 3,
        borderRadius: 7,
        backgroundColor: "#FEF3C7",
    },
    codeText: { flexShrink: 1, fontSize: 11.5, fontWeight: "800", letterSpacing: 0.1, color: "#7C2D12" },
    copied: { color: "#15803D" },
});
