import { useEffect, useState } from "react";
import { Modal, View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Clipboard from "expo-clipboard";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getWelcomeOffer, markWelcomeOfferSeen } from "../service/couponApi";
import { Analytics } from "../service/analytics";

/** The code the user claimed; the RPC payment screen fills it in for them. */
export const CLAIMED_COUPON_KEY = "claimedWelcomeCoupon";

const TARGET_NAMES = { RPC: "RPC training", COURSE: "courses", SERVICE: "services", PRODUCT: "products" };

/**
 * First-time offer popup on Home. The server decides who sees it (once per user, new users only if
 * staff chose so). "Claim" copies the coupon code.
 */
export default function WelcomeOfferPopup({ userId, onExplore }) {
    const [offer, setOffer] = useState(null);
    const [claimed, setClaimed] = useState(false);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (!userId) return undefined;
        let cancelled = false;
        // Let Home settle first so the popup doesn't jump in mid-load
        const timer = setTimeout(() => {
            getWelcomeOffer()
                .then((o) => {
                    if (!cancelled && o?.code) {
                        setOffer(o);
                        Analytics.logEvent?.("welcome_offer_shown", { coupon_code: o.code });
                    }
                })
                .catch(() => { });
        }, 1200);
        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [userId]);

    if (!offer) return null;

    const close = () => {
        if (!claimed) markWelcomeOfferSeen(offer.couponId, false).catch(() => { });
        setOffer(null);
        setClaimed(false);
    };

    const claim = async () => {
        setBusy(true);
        try {
            await Clipboard.setStringAsync(offer.code);
            await AsyncStorage.setItem(CLAIMED_COUPON_KEY, offer.code);
            markWelcomeOfferSeen(offer.couponId, true).catch(() => { });
            Analytics.logEvent?.("welcome_offer_claimed", { coupon_code: offer.code });
            setClaimed(true);
        } finally {
            setBusy(false);
        }
    };

    const where = (offer.appliesTo || []).map((t) => TARGET_NAMES[t] || t).join(", ");
    const until = offer.expiresAt ? new Date(offer.expiresAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : null;

    return (
        <Modal visible transparent animationType="fade" onRequestClose={close}>
            <View style={styles.backdrop}>
                <View style={styles.card} accessibilityViewIsModal>
                    <TouchableOpacity style={styles.close} onPress={close} accessibilityRole="button" accessibilityLabel="Close offer" hitSlop={10}>
                        <Ionicons name="close" size={20} color="#6B7280" />
                    </TouchableOpacity>

                    <LinearGradient colors={["#FDE68A", "#F59E0B"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.badge}>
                        <Ionicons name="gift" size={30} color="#FFFFFF" />
                    </LinearGradient>

                    <Text style={styles.kicker}>WELCOME OFFER</Text>
                    <Text style={styles.discount}>{offer.discountText}</Text>
                    <Text style={styles.title}>{offer.title}</Text>
                    {!!offer.description && <Text style={styles.body}>{offer.description}</Text>}
                    {!!where && <Text style={styles.meta}>On {where}{until ? ` · valid till ${until}` : ""}</Text>}

                    <View style={styles.codeBox}>
                        <Text style={styles.codeLabel}>Coupon code</Text>
                        <Text style={styles.code} selectable>{offer.code}</Text>
                    </View>

                    {claimed ? (
                        <>
                            <View style={styles.copied}>
                                <Ionicons name="checkmark-circle" size={18} color="#059669" />
                                <Text style={styles.copiedText}>Code copied! Apply it at checkout.</Text>
                            </View>
                            {onExplore && (
                                <TouchableOpacity style={styles.primary} onPress={() => { close(); onExplore(offer); }} accessibilityRole="button">
                                    <Text style={styles.primaryText}>Book now</Text>
                                </TouchableOpacity>
                            )}
                            <TouchableOpacity style={styles.secondary} onPress={close} accessibilityRole="button">
                                <Text style={styles.secondaryText}>Close</Text>
                            </TouchableOpacity>
                        </>
                    ) : (
                        <>
                            <TouchableOpacity style={styles.primary} onPress={claim} disabled={busy} accessibilityRole="button" accessibilityLabel={`Claim and copy coupon ${offer.code}`}>
                                {busy ? <ActivityIndicator color="#FFFFFF" /> : (
                                    <>
                                        <Ionicons name="copy-outline" size={18} color="#FFFFFF" />
                                        <Text style={styles.primaryText}>Claim</Text>
                                    </>
                                )}
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.secondary} onPress={close} accessibilityRole="button">
                                <Text style={styles.secondaryText}>Maybe later</Text>
                            </TouchableOpacity>
                        </>
                    )}
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: { flex: 1, backgroundColor: "rgba(15,23,42,0.6)", alignItems: "center", justifyContent: "center", padding: 24 },
    card: { width: "100%", maxWidth: 360, backgroundColor: "#FFFFFF", borderRadius: 24, padding: 24, alignItems: "center" },
    close: { position: "absolute", top: 12, right: 12, padding: 6, zIndex: 2 },
    badge: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center", marginBottom: 12 },
    kicker: { fontSize: 11, fontWeight: "800", letterSpacing: 1.5, color: "#B45309" },
    discount: { fontSize: 34, fontWeight: "900", color: "#111827", marginTop: 4, textAlign: "center" },
    title: { fontSize: 16, fontWeight: "700", color: "#1F2937", marginTop: 4, textAlign: "center" },
    body: { fontSize: 13, color: "#4B5563", marginTop: 6, textAlign: "center", lineHeight: 19 },
    meta: { fontSize: 12, color: "#6B7280", marginTop: 6, textAlign: "center" },
    codeBox: {
        marginTop: 16, width: "100%", borderWidth: 1.5, borderStyle: "dashed", borderColor: "#F59E0B",
        backgroundColor: "#FFFBEB", borderRadius: 14, paddingVertical: 10, alignItems: "center",
    },
    codeLabel: { fontSize: 11, color: "#92400E", fontWeight: "600" },
    code: { fontSize: 22, fontWeight: "900", letterSpacing: 2, color: "#92400E", marginTop: 2 },
    copied: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 14 },
    copiedText: { color: "#059669", fontWeight: "700", fontSize: 13 },
    primary: {
        marginTop: 16, width: "100%", backgroundColor: "#F59E0B", borderRadius: 14, paddingVertical: 14,
        flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8,
    },
    primaryText: { color: "#FFFFFF", fontSize: 16, fontWeight: "800" },
    secondary: { marginTop: 8, paddingVertical: 10 },
    secondaryText: { color: "#6B7280", fontSize: 14, fontWeight: "600" },
});
