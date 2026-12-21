import { errorText } from "../utils/errorText";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import {
    TrackedPressable as Pressable,
    TrackedTouchableOpacity as TouchableOpacity,
} from "./TrackedTouchable";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { cancelBooking, getCancelPreview } from "../service/serviceEnrollmentApi";
import { useTheme } from "../contexts/ThemeContext";

const BRAND_GOLD = "#eab308";
const RED = "#DC2626";

const inr = (v) => `₹${Math.round(Number(v || 0)).toLocaleString("en-IN")}`;

export default function CancelBookingSheet({ visible, bookingId, onClose, onCancelled, onReschedule }) {
    const { isDark, colors } = useTheme();
    const insets = useSafeAreaInsets();

    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [loadError, setLoadError] = useState(null);
    const [reason, setReason] = useState(null);
    const [comment, setComment] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const bg = colors?.card ?? (isDark ? "#111827" : "#FFFFFF");
    const text = colors?.text ?? (isDark ? "#F9FAFB" : "#0F172A");
    const muted = colors?.textSecondary ?? (isDark ? "#9CA3AF" : "#64748B");
    const border = colors?.border ?? (isDark ? "#1F2937" : "#E5E7EB");
    const soft = isDark ? "#1F2937" : "#F8FAFC";

    useEffect(() => {
        if (!visible || !bookingId) return;
        let active = true;
        setPreview(null);
        setReason(null);
        setComment("");
        setLoadError(null);
        setLoading(true);
        getCancelPreview(bookingId)
            .then((p) => active && setPreview(p))
            .catch((e) => active && setLoadError(errorText(e, "Couldn't load cancellation details")))
            .finally(() => active && setLoading(false));
        return () => {
            active = false;
        };
    }, [visible, bookingId]);

    const selected = preview?.reasons?.find((r) => r.code === reason);
    const needsComment = !!selected?.needsComment;
    const canSubmit = !!selected && (!needsComment || comment.trim().length >= 5) && !submitting;
    const pilotReason = reason && reason.startsWith("PILOT_");
    const fee = pilotReason ? 0 : Number(preview?.cancellationFee || 0);
    const refund = Math.max(0, Number(preview?.paidAmount || 0) - fee);

    const submit = () => {
        if (!canSubmit) return;
        Alert.alert(
            "Cancel this booking?",
            refund > 0
                ? `${inr(refund)} will be refunded to your original payment method in 5–7 working days.`
                : "This booking will be cancelled.",
            [
                { text: "Keep booking", style: "cancel" },
                {
                    text: "Yes, cancel",
                    style: "destructive",
                    onPress: async () => {
                        setSubmitting(true);
                        try {
                            const result = await cancelBooking(bookingId, { reasonCode: reason, comment: comment.trim() });
                            onCancelled?.(result);
                        } catch (e) {
                            Alert.alert("Couldn't cancel", errorText(e, "Please try again"));
                        } finally {
                            setSubmitting(false);
                        }
                    },
                },
            ],
        );
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
                <Pressable style={styles.backdrop} onPress={submitting ? undefined : onClose} />

                <View style={[styles.sheet, { backgroundColor: bg, paddingBottom: insets.bottom + 16 }]}>
                    <View style={[styles.handle, { backgroundColor: border }]} />

                    <View style={styles.header}>
                        <Text style={[styles.title, { color: text }]}>Cancel booking</Text>
                        <TouchableOpacity onPress={onClose} disabled={submitting} hitSlop={10}>
                            <Ionicons name="close" size={22} color={muted} />
                        </TouchableOpacity>
                    </View>

                    {loading && (
                        <View style={styles.center}>
                            <ActivityIndicator color={BRAND_GOLD} />
                        </View>
                    )}

                    {!loading && loadError && (
                        <View style={styles.center}>
                            <Ionicons name="alert-circle-outline" size={36} color={RED} />
                            <Text style={[styles.blocked, { color: text }]}>{loadError}</Text>
                        </View>
                    )}

                    {!loading && preview && !preview.canCancel && (
                        <View style={styles.center}>
                            <Ionicons name="lock-closed-outline" size={36} color={muted} />
                            <Text style={[styles.blocked, { color: text }]}>{preview.blockedReason}</Text>
                            <TouchableOpacity style={[styles.secondaryBtn, { borderColor: border }]} onPress={onClose}>
                                <Text style={[styles.secondaryText, { color: text }]}>Okay</Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    {!loading && preview?.canCancel && (
                        <>
                            <ScrollView style={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                                {onReschedule && (
                                    <TouchableOpacity
                                        onPress={onReschedule}
                                        disabled={submitting}
                                        style={[styles.reason, { borderColor: BRAND_GOLD, backgroundColor: isDark ? "#3A2F0B" : "#FEFCE8", marginBottom: 14 }]}
                                    >
                                        <Ionicons name="calendar-outline" size={20} color={BRAND_GOLD} />
                                        <Text style={[styles.reasonText, { color: text }]}>Only the date doesn't suit you? Change it instead</Text>
                                        <Ionicons name="chevron-forward" size={18} color={muted} />
                                    </TouchableOpacity>
                                )}
                                <View style={[styles.refundCard, { backgroundColor: soft, borderColor: border }]}>
                                    <Row label="Amount paid" value={inr(preview.paidAmount)} color={text} muted={muted} />
                                    {fee > 0 && <Row label="Cancellation fee" value={`- ${inr(fee)}`} color={RED} muted={muted} />}
                                    <View style={[styles.divider, { backgroundColor: border }]} />
                                    <Row label="Refund amount" value={inr(refund)} color="#16A34A" muted={text} bold />
                                    <View style={styles.noteRow}>
                                        <Ionicons name="information-circle-outline" size={15} color={muted} />
                                        <Text style={[styles.note, { color: muted }]}>
                                            {pilotReason && Number(preview.cancellationFee) > 0
                                                ? "No cancellation fee because of the pilot. You'll get a full refund."
                                                : preview.policyNote}
                                        </Text>
                                    </View>
                                </View>

                                <Text style={[styles.section, { color: text }]}>Why are you cancelling?</Text>

                                {preview.reasons.map((r) => {
                                    const on = reason === r.code;
                                    return (
                                        <TouchableOpacity
                                            key={r.code}
                                            activeOpacity={0.8}
                                            onPress={() => setReason(r.code)}
                                            style={[
                                                styles.reason,
                                                { borderColor: on ? BRAND_GOLD : border, backgroundColor: on ? (isDark ? "#3A2F0B" : "#FEFCE8") : bg },
                                            ]}
                                        >
                                            <Ionicons name={on ? "radio-button-on" : "radio-button-off"} size={20} color={on ? BRAND_GOLD : muted} />
                                            <Text style={[styles.reasonText, { color: text }]}>{r.label}</Text>
                                        </TouchableOpacity>
                                    );
                                })}

                                {!!reason && (
                                    <TextInput
                                        value={comment}
                                        onChangeText={setComment}
                                        placeholder={needsComment ? "Tell us why you are cancelling" : "Add a note (optional)"}
                                        placeholderTextColor={muted}
                                        multiline
                                        maxLength={400}
                                        style={[styles.input, { color: text, borderColor: border, backgroundColor: soft }]}
                                    />
                                )}
                            </ScrollView>

                            <View style={styles.actions}>
                                <TouchableOpacity
                                    style={[styles.secondaryBtn, styles.flex, { borderColor: border }]}
                                    onPress={onClose}
                                    disabled={submitting}
                                >
                                    <Text style={[styles.secondaryText, { color: text }]}>Keep booking</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.cancelBtn, styles.flex, !canSubmit && styles.disabled]}
                                    onPress={submit}
                                    disabled={!canSubmit}
                                >
                                    {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.cancelText}>Cancel booking</Text>}
                                </TouchableOpacity>
                            </View>
                        </>
                    )}
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}

function Row({ label, value, color, muted, bold }) {
    return (
        <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: muted }, bold && styles.bold]}>{label}</Text>
            <Text style={[styles.rowValue, { color }, bold && styles.bold]}>{value}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)" },
    sheet: { maxHeight: "88%", borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingHorizontal: 18, paddingTop: 8 },
    handle: { alignSelf: "center", width: 40, height: 4, borderRadius: 2, marginBottom: 10 },
    header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
    title: { fontSize: 18, fontWeight: "800" },
    center: { alignItems: "center", paddingVertical: 28, gap: 12 },
    blocked: { fontSize: 14, textAlign: "center", lineHeight: 20, paddingHorizontal: 12 },
    body: { flexGrow: 0 },
    refundCard: { borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 18 },
    row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 4 },
    rowLabel: { fontSize: 13.5 },
    rowValue: { fontSize: 14, fontWeight: "700" },
    bold: { fontSize: 15, fontWeight: "800" },
    divider: { height: 1, marginVertical: 8 },
    noteRow: { flexDirection: "row", gap: 6, marginTop: 10, alignItems: "flex-start" },
    note: { flex: 1, fontSize: 12, lineHeight: 17 },
    section: { fontSize: 15, fontWeight: "800", marginBottom: 10 },
    reason: { flexDirection: "row", alignItems: "center", gap: 10, borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 12, marginBottom: 8 },
    reasonText: { fontSize: 14, fontWeight: "600", flex: 1 },
    input: { borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 80, textAlignVertical: "top", fontSize: 14, marginTop: 4, marginBottom: 8 },
    actions: { flexDirection: "row", gap: 10, marginTop: 12 },
    secondaryBtn: { height: 50, borderRadius: 12, borderWidth: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 20 },
    secondaryText: { fontSize: 15, fontWeight: "700" },
    cancelBtn: { height: 50, borderRadius: 12, backgroundColor: RED, alignItems: "center", justifyContent: "center" },
    cancelText: { color: "#fff", fontSize: 15, fontWeight: "800" },
    disabled: { opacity: 0.45 },
});