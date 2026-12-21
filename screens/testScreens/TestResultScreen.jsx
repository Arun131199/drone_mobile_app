import { useState } from "react";
import { ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
import { TrackedTouchableOpacity as TouchableOpacity } from "../../components/TrackedTouchable";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Clipboard from "expo-clipboard";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";
import Toast from "../../components/Toast";

const formatDate = (value) => {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

export default function TestResultScreen({ navigation, route }) {
    const { result, test } = route.params;
    const { isDark, colors } = useTheme();
    const [toast, setToast] = useState({ visible: false, message: "", type: "success" });
    const expired = result?.status === "EXPIRED";
    const hasCoupon = Boolean(result?.couponCode);
    const percentage = Number(result?.percentage ?? 0);

    const handleCopy = async () => {
        try {
            await Clipboard.setStringAsync(result.couponCode);
            setToast({ visible: true, message: "Coupon code copied", type: "success" });
        } catch (error) {
            console.error(error);
            setToast({ visible: true, message: "Unable to copy the code", type: "error" });
        }
    };

    const goHome = () => navigation.navigate("MainTabs", { screen: "Home" });

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={colors.background} />

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <Text style={[styles.heading, { color: colors.text }]}>
                    {expired ? "Time's up" : "Test completed"}
                </Text>
                {test?.title ? (
                    <Text style={[styles.subHeading, { color: colors.textSecondary }]}>{test.title}</Text>
                ) : null}

                <View style={[styles.scoreCircle, expired && styles.scoreCircleExpired]}>
                    {expired ? (
                        <Ionicons name="alarm-outline" size={56} color="#DC2626" />
                    ) : (
                        <>
                            <Text style={styles.scorePercent}>{percentage % 1 === 0 ? percentage.toFixed(0) : percentage.toFixed(1)}%</Text>
                            <Text style={styles.scoreFraction}>
                                {result.score}/{result.totalQuestions}
                            </Text>
                        </>
                    )}
                </View>

                {expired ? (
                    <Text style={[styles.message, { color: colors.textSecondary }]}>
                        The time ended before your answers were submitted, so this attempt was not scored.
                    </Text>
                ) : hasCoupon ? (
                    <View style={[styles.couponCard, { backgroundColor: isDark ? "#1E293B" : "#FFFBEB", borderColor: "#eab308" }]}>
                        <View style={styles.couponHeader}>
                            <Ionicons name="gift" size={22} color="#eab308" />
                            <Text style={[styles.couponTitle, { color: colors.text }]}>You earned a coupon!</Text>
                        </View>
                        <Text style={styles.couponDiscount}>{result.discountPercent}% OFF</Text>
                        <Text style={[styles.couponSub, { color: colors.textSecondary }]}>
                            On courses and products in the app
                        </Text>

                        <TouchableOpacity style={styles.codeBox} activeOpacity={0.8} onPress={handleCopy}>
                            <Text style={styles.codeText}>{result.couponCode}</Text>
                            <Ionicons name="copy-outline" size={20} color="#92400E" />
                        </TouchableOpacity>

                        {result.couponExpiresAt ? (
                            <Text style={[styles.expiryText, { color: colors.textSecondary }]}>
                                Valid until {formatDate(result.couponExpiresAt)}
                            </Text>
                        ) : null}
                    </View>
                ) : (
                    <Text style={[styles.message, { color: colors.textSecondary }]}>
                        No coupon this time. Higher scores earn bigger discount coupons, so keep practising!
                    </Text>
                )}

                {hasCoupon && !expired ? (
                    <View style={styles.shopRow}>
                        <TouchableOpacity
                            style={[styles.outlineButton, { borderColor: colors.border, backgroundColor: colors.card }]}
                            onPress={() => navigation.navigate("Courses")}
                        >
                            <Ionicons name="book-outline" size={18} color={colors.text} />
                            <Text style={[styles.outlineText, { color: colors.text }]}>Courses</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.outlineButton, { borderColor: colors.border, backgroundColor: colors.card }]}
                            onPress={() => navigation.navigate("MainTabs", { screen: "Store" })}
                        >
                            <Ionicons name="bag-outline" size={18} color={colors.text} />
                            <Text style={[styles.outlineText, { color: colors.text }]}>Store</Text>
                        </TouchableOpacity>
                    </View>
                ) : null}

                <TouchableOpacity style={styles.primaryButton} onPress={goHome}>
                    <Text style={styles.primaryButtonText}>Back to Home</Text>
                </TouchableOpacity>

                {hasCoupon ? (
                    <TouchableOpacity onPress={() => navigation.navigate("MyCoupons")}>
                        <Text style={styles.linkText}>View all my coupons</Text>
                    </TouchableOpacity>
                ) : null}
            </ScrollView>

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
    content: { alignItems: "center", padding: 24, paddingTop: 32, gap: 14 },
    heading: { fontSize: 26, fontWeight: "800" },
    subHeading: { fontSize: 14 },
    scoreCircle: {
        width: 170,
        height: 170,
        borderRadius: 85,
        borderWidth: 8,
        borderColor: "#eab308",
        alignItems: "center",
        justifyContent: "center",
        marginVertical: 14,
    },
    scoreCircleExpired: { borderColor: "#FCA5A5" },
    scorePercent: { fontSize: 40, fontWeight: "900", color: "#eab308" },
    scoreFraction: { fontSize: 15, fontWeight: "600", color: "#6B7280", marginTop: 2 },
    message: { fontSize: 14, textAlign: "center", lineHeight: 21, paddingHorizontal: 12 },
    couponCard: {
        width: "100%",
        alignItems: "center",
        padding: 20,
        borderRadius: 20,
        borderWidth: 2,
        borderStyle: "dashed",
        gap: 6,
    },
    couponHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
    couponTitle: { fontSize: 16, fontWeight: "700" },
    couponDiscount: { fontSize: 38, fontWeight: "900", color: "#eab308", marginTop: 4 },
    couponSub: { fontSize: 13 },
    codeBox: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        marginTop: 12,
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 12,
        backgroundColor: "#FEF3C7",
    },
    codeText: { fontSize: 20, fontWeight: "800", letterSpacing: 2, color: "#92400E" },
    expiryText: { fontSize: 12, marginTop: 6 },
    shopRow: { flexDirection: "row", gap: 12, width: "100%" },
    outlineButton: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        height: 48,
        borderRadius: 14,
        borderWidth: 1.5,
    },
    outlineText: { fontSize: 15, fontWeight: "700" },
    primaryButton: {
        width: "100%",
        height: 52,
        borderRadius: 14,
        backgroundColor: "#eab308",
        alignItems: "center",
        justifyContent: "center",
        marginTop: 4,
    },
    primaryButtonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "800" },
    linkText: { color: "#B45309", fontSize: 14, fontWeight: "700", marginTop: 4 },
});