import { useEffect, useRef, useState } from "react";
import { Animated, Image, StyleSheet, Text, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { TrackedTouchableOpacity as TouchableOpacity } from "./TrackedTouchable";
import useBalanceDue from "../hooks/useBalanceDue";
import { formatDay, rupees } from "../utils/rpto";

const HIDDEN_KEY = "balanceDueHidden";
const SOON_DAYS = 3;

const today = () => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};

/** Whole days until a batch starts ("2027-01-04"), or null without a date. */
const daysUntil = (value) => {
    const [y, m, d] = String(value || "").split("T")[0].split("-").map(Number);
    return y && m && d ? Math.round((new Date(y, m - 1, d) - today()) / 86400000) : null;
};

/** On Home, only for customers who paid an initial amount: what is left and the way to pay it. Closing it hides it for the day. */
export default function BalanceDueCard({ userId, rpcImage, refreshing }) {
    const navigation = useNavigation();
    const { items, paid, fee, balance } = useBalanceDue(userId, refreshing);
    const [hidden, setHidden] = useState(null); // null until the saved choice is read
    const appear = useRef(new Animated.Value(0)).current;
    const hideMark = `${userId}:${today().toDateString()}`;

    useEffect(() => {
        AsyncStorage.getItem(HIDDEN_KEY).then((v) => setHidden(v === hideMark)).catch(() => setHidden(false));
    }, [hideMark]);

    const visible = hidden === false && items.length > 0;
    useEffect(() => {
        if (visible) Animated.spring(appear, { toValue: 1, friction: 8, useNativeDriver: true }).start();
        else appear.setValue(0);
    }, [visible, appear]);

    if (!visible) return null;

    const first = items[0];
    const one = items.length === 1;
    const days = daysUntil(first.batchDate);
    const soon = days != null && days >= 0 && days <= SOON_DAYS;
    const image = first.image || (first.rpc ? rpcImage : null);

    // A course opens on its own page with the pay button; RPC and several courses are together in My Courses
    const open = () => (one && !first.rpc
        ? navigation.navigate("MyCourseDetail", { enrollment: first.enrollment })
        : navigation.navigate("MyCourses"));

    const hide = () => {
        setHidden(true);
        AsyncStorage.setItem(HIDDEN_KEY, hideMark).catch(() => { });
    };

    return (
        <Animated.View
            style={[styles.card, soon && styles.cardSoon, {
                opacity: appear, transform: [{ translateY: appear.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }],
            }]}
        >
            {image
                ? <Image source={{ uri: image }} style={styles.photo} resizeMode="cover" />
                : <View style={[styles.photo, styles.noPhoto]}><Ionicons name="airplane" size={34} color="#B45309" /></View>}

            <View style={styles.body}>
                <View style={[styles.badge, soon && styles.badgeSoon]}>
                    <Ionicons name={soon ? "alarm" : "checkmark-circle"} size={13} color={soon ? "#B91C1C" : "#15803D"} />
                    <Text style={[styles.badgeText, soon && { color: "#B91C1C" }]}>
                        {!soon ? (one ? "Seat confirmed" : "Seats confirmed") : days === 0 ? "Batch starts today" : `Batch starts ${formatDay(first.batchDate).slice(0, 6)}`}
                    </Text>
                </View>

                <Text style={styles.name} numberOfLines={1}>{one ? first.name : `${items.length} courses`}</Text>

                <View style={styles.track}>
                    <View style={[styles.fill, { width: `${Math.max(4, Math.min(100, (paid / fee) * 100))}%` }]} />
                </View>
                <Text style={styles.note}>{rupees(paid)} of {rupees(fee)} paid</Text>

                <TouchableOpacity onPress={open} activeOpacity={0.85} accessibilityRole="button" accessibilityLabel={`Pay the balance of ${rupees(balance)}`}>
                    <LinearGradient colors={soon ? ["#DC2626", "#EF4444"] : ["#F59E0B", "#EAB308"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.button}>
                        <Text style={styles.buttonText}>Pay {rupees(balance)}</Text>
                        <Ionicons name="arrow-forward" size={17} color="#FFFFFF" />
                    </LinearGradient>
                </TouchableOpacity>
            </View>

            <TouchableOpacity onPress={hide} style={styles.close} hitSlop={8} accessibilityRole="button" accessibilityLabel="Hide until tomorrow">
                <Ionicons name="close" size={18} color="#6B7280" />
            </TouchableOpacity>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: "row", marginHorizontal: 20, marginTop: 16, backgroundColor: "#FFFFFF", borderRadius: 20, borderWidth: 1, borderColor: "#F1F5F9",
        shadowColor: "#0F172A", shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.12, shadowRadius: 12, elevation: 5,
    },
    cardSoon: { borderColor: "#FCA5A5" },
    photo: { width: 96, borderTopLeftRadius: 19, borderBottomLeftRadius: 19, backgroundColor: "#F1F5F9" },
    noPhoto: { backgroundColor: "#FEF3C7", alignItems: "center", justifyContent: "center" },
    body: { flex: 1, padding: 14 },
    badge: {
        flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: 4, backgroundColor: "#DCFCE7",
        borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3,
    },
    badgeSoon: { backgroundColor: "#FEE2E2" },
    badgeText: { fontSize: 12, fontWeight: "700", color: "#15803D" },
    name: { fontSize: 15, fontWeight: "800", color: "#111827", marginTop: 6 },
    track: { height: 7, borderRadius: 4, backgroundColor: "#E5E7EB", marginTop: 9, overflow: "hidden" },
    fill: { height: 7, borderRadius: 4, backgroundColor: "#16A34A" },
    note: { fontSize: 12, fontWeight: "600", color: "#6B7280", marginTop: 5 },
    button: {
        flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 12, minHeight: 44, marginTop: 10,
    },
    buttonText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
    close: { position: "absolute", top: 4, right: 4, width: 32, height: 32, alignItems: "center", justifyContent: "center" },
});
