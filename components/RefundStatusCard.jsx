import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../contexts/ThemeContext";

const inr = (v) => `₹${Math.round(Number(v || 0)).toLocaleString("en-IN")}`;

const STATUS = {
    PENDING: { icon: "time-outline", color: "#D97706", bg: "#FEF3C7", title: "Refund initiated", sub: "It will reach your original payment method in 5–7 working days." },
    PROCESSED: { icon: "checkmark-circle", color: "#16A34A", bg: "#DCFCE7", title: "Refund processed", sub: "The amount has been sent back to your original payment method." },
    FAILED: { icon: "alert-circle", color: "#DC2626", bg: "#FEE2E2", title: "Refund in progress", sub: "We hit a problem sending your refund. Our team is retrying it." },
    NOT_APPLICABLE: { icon: "information-circle-outline", color: "#64748B", bg: "#F1F5F9", title: "No refund", sub: "No payment was taken, so there is nothing to refund." },
};

export default function RefundStatusCard({ booking, noun = "Booking" }) {
    const { isDark, colors } = useTheme();
    if (!booking || booking.status !== "CANCELLED") return null;

    const s = STATUS[booking.refundStatus] ?? STATUS.NOT_APPLICABLE;
    const text = colors?.text ?? (isDark ? "#F9FAFB" : "#0F172A");
    const muted = colors?.textSecondary ?? (isDark ? "#9CA3AF" : "#64748B");
    const card = colors?.card ?? (isDark ? "#111827" : "#FFFFFF");
    const border = colors?.border ?? (isDark ? "#1F2937" : "#E5E7EB");

    return (
        <View style={[styles.card, { backgroundColor: card, borderColor: border }]}>
            <View style={styles.head}>
                <Ionicons name="close-circle" size={20} color="#DC2626" />
                <Text style={[styles.title, { color: text }]}>{noun} cancelled</Text>
            </View>
            {!!booking.cancelReasonText && (
                <Text style={[styles.reason, { color: muted }]}>Reason: {booking.cancelReasonText}</Text>
            )}

            <View style={[styles.refund, { backgroundColor: isDark ? "#1F2937" : s.bg }]}>
                <Ionicons name={s.icon} size={22} color={s.color} />
                <View style={{ flex: 1 }}>
                    <Text style={[styles.refundTitle, { color: s.color }]}>
                        {s.title}
                        {Number(booking.refundAmount) > 0 ? ` · ${inr(booking.refundAmount)}` : ""}
                    </Text>
                    <Text style={[styles.refundSub, { color: muted }]}>{s.sub}</Text>
                    {Number(booking.cancellationFee) > 0 && (
                        <Text style={[styles.refundSub, { color: muted }]}>Cancellation fee: {inr(booking.cancellationFee)}</Text>
                    )}
                    {!!booking.refundId && <Text style={[styles.refId, { color: muted }]}>Refund ID: {booking.refundId}</Text>}
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: { borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 14 },
    head: { flexDirection: "row", alignItems: "center", gap: 8 },
    title: { fontSize: 15, fontWeight: "800" },
    reason: { fontSize: 13, marginTop: 6, lineHeight: 18 },
    refund: { flexDirection: "row", gap: 10, borderRadius: 12, padding: 12, marginTop: 12 },
    refundTitle: { fontSize: 14, fontWeight: "800" },
    refundSub: { fontSize: 12, marginTop: 3, lineHeight: 17 },
    refId: { fontSize: 11, marginTop: 6 },
});