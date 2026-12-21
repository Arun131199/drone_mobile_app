import { useCallback, useState } from "react";
import {
    ActivityIndicator, FlatList, StatusBar, StyleSheet, Text, View } from "react-native";
import {
    TrackedRefreshControl as RefreshControl,
    TrackedTouchableOpacity as TouchableOpacity,
} from "../../components/TrackedTouchable";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Clipboard from "expo-clipboard";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useTheme } from "../../contexts/ThemeContext";
import Toast from "../../components/Toast";
import { getErrorMessage, getMyCoupons } from "../../service/mobileTestApi";

const formatDate = (value) => {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

const getStatus = (coupon) => {
    if (coupon.used) return "USED";
    if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) return "EXPIRED";
    return "ACTIVE";
};

const STATUS_STYLES = {
    ACTIVE: { bg: "#DCFCE7", text: "#15803D" },
    USED: { bg: "#E5E7EB", text: "#4B5563" },
    EXPIRED: { bg: "#FEE2E2", text: "#B91C1C" },
};

export default function MyCouponsScreen({ navigation }) {
    const { isDark, colors } = useTheme();
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [toast, setToast] = useState({ visible: false, message: "", type: "success" });

    const loadCoupons = useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }
        try {
            const data = await getMyCoupons();
            setCoupons(data);
        } catch (error) {
            console.error(error);
            setToast({
                visible: true,
                message: getErrorMessage(error, "Unable to load your coupons."),
                type: "error",
            });
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadCoupons();
        }, [loadCoupons])
    );

    const handleCopy = async (code) => {
        try {
            await Clipboard.setStringAsync(code);
            setToast({ visible: true, message: "Coupon code copied", type: "success" });
        } catch (error) {
            console.error(error);
            setToast({ visible: true, message: "Unable to copy the code", type: "error" });
        }
    };

    const renderItem = ({ item }) => {
        const status = getStatus(item);
        const statusStyle = STATUS_STYLES[status];
        const inactive = status !== "ACTIVE";

        return (
            <View
                style={[
                    styles.card,
                    { backgroundColor: colors.card, borderColor: colors.border },
                    inactive && styles.cardInactive,
                ]}
            >
                <View style={styles.cardTop}>
                    <Text style={styles.discount}>{item.discountPercent}% OFF</Text>
                    <View style={[styles.statusChip, { backgroundColor: statusStyle.bg }]}>
                        <Text style={[styles.statusText, { color: statusStyle.text }]}>{status}</Text>
                    </View>
                </View>

                <TouchableOpacity
                    style={styles.codeBox}
                    activeOpacity={0.8}
                    disabled={inactive}
                    onPress={() => handleCopy(item.code)}
                >
                    <Text style={styles.codeText}>{item.code}</Text>
                    {!inactive ? <Ionicons name="copy-outline" size={18} color="#92400E" /> : null}
                </TouchableOpacity>

                <Text style={[styles.expiry, { color: colors.textSecondary }]}>
                    {item.used ? "Already used" : `Valid until ${formatDate(item.expiresAt)}`}
                </Text>
            </View>
        );
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={colors.background} />

            <View style={[styles.header, { borderBottomColor: colors.border }]}>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={[styles.backButton, { backgroundColor: colors.card }]}
                >
                    <Ionicons name="chevron-back" size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>My Coupons</Text>
                <View style={styles.headerSpacer} />
            </View>

            {loading ? (
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color="#eab308" />
                </View>
            ) : (
                <FlatList
                    data={coupons}
                    keyExtractor={(item) => item.code}
                    renderItem={renderItem}
                    contentContainerStyle={coupons.length === 0 ? styles.emptyContainer : styles.listContent}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={() => loadCoupons(true)} tintColor="#eab308" />
                    }
                    ListEmptyComponent={
                        <View style={styles.centered}>
                            <Ionicons name="ticket-outline" size={60} color="#eab308" />
                            <Text style={[styles.emptyTitle, { color: colors.text }]}>No coupons yet</Text>
                            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                                Take the test and score well to earn discount coupons.
                            </Text>
                            <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.navigate("TestIntro")}>
                                <Text style={styles.primaryButtonText}>Take the Test</Text>
                            </TouchableOpacity>
                        </View>
                    }
                />
            )}

            <Toast
                visible={toast.visible}
                message={toast.message}
                type={toast.type}
                onHide={() => setToast((prev) => ({ ...prev, visible: false }))}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: "center",
        justifyContent: "center",
    },
    headerTitle: { fontSize: 18, fontWeight: "700" },
    headerSpacer: { width: 40 },
    centered: { flex: 1, alignItems: "center", justifyContent: "center", gap: 10, paddingHorizontal: 32 },
    listContent: { padding: 16, gap: 12 },
    emptyContainer: { flexGrow: 1 },
    emptyTitle: { fontSize: 20, fontWeight: "700", marginTop: 6 },
    emptyText: { fontSize: 14, textAlign: "center", lineHeight: 20 },
    card: {
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        gap: 10,
    },
    cardInactive: { opacity: 0.6 },
    cardTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    discount: { fontSize: 24, fontWeight: "900", color: "#eab308" },
    statusChip: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
    statusText: { fontSize: 11, fontWeight: "800" },
    codeBox: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 12,
        backgroundColor: "#FEF3C7",
    },
    codeText: { fontSize: 18, fontWeight: "800", letterSpacing: 2, color: "#92400E" },
    expiry: { fontSize: 12 },
    primaryButton: {
        height: 48,
        borderRadius: 14,
        paddingHorizontal: 28,
        backgroundColor: "#eab308",
        alignItems: "center",
        justifyContent: "center",
        marginTop: 8,
    },
    primaryButtonText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
});