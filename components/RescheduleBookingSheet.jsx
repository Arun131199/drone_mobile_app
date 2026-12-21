import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Modal, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import {
    TrackedPressable as Pressable,
    TrackedTouchableOpacity as TouchableOpacity,
} from "./TrackedTouchable";
import RazorpayCheckout from "./RazorpayCheckout";
import TimeSlotPicker from "./TimeSlotPicker";
import {
    confirmReschedulePayment,
    createRescheduleOrder,
    getRescheduleOptions,
    rescheduleBooking,
} from "../service/serviceEnrollmentApi";
import { errorText, paidErrorText, readable } from "../utils/errorText";
import { useTheme } from "../contexts/ThemeContext";
import RefundPolicyNote from "./RefundPolicyNote";

const BRAND_GOLD = "#eab308";

// "2026-12-18" -> local date (new Date(string) would read it as UTC)
const toDate = (iso) => {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d);
};

/** Moves a service booking to another date and slot. The server decides the rules, dates and fee. */
export default function RescheduleBookingSheet({ visible, booking, onClose, onRescheduled }) {
    const { isDark, colors } = useTheme();
    const insets = useSafeAreaInsets();
    const bookingId = booking?.rawId;

    const [options, setOptions] = useState(null);
    const [loadError, setLoadError] = useState(null);
    const [day, setDay] = useState(null);
    const [slot, setSlot] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [order, setOrder] = useState(null); // Razorpay order while the fee is being paid

    const bg = colors?.card ?? (isDark ? "#111827" : "#FFFFFF");
    const text = colors?.text ?? (isDark ? "#F9FAFB" : "#0F172A");
    const muted = colors?.textSecondary ?? (isDark ? "#9CA3AF" : "#64748B");
    const border = colors?.border ?? (isDark ? "#1F2937" : "#E5E7EB");
    const soft = isDark ? "#1F2937" : "#F8FAFC";
    const picked = isDark ? "#3A2F0B" : "#FEFCE8";

    useEffect(() => {
        if (!visible || !bookingId) return;
        let active = true;
        setOptions(null);
        setLoadError(null);
        setDay(null);
        setSlot(null);
        getRescheduleOptions(bookingId)
            .then((o) => active && setOptions(o))
            .catch((e) => active && setLoadError(errorText(e, "Couldn't load the available dates")));
        return () => {
            active = false;
        };
    }, [visible, bookingId]);

    const fee = Number(options?.fee || 0);
    const canSubmit = !!day && !!slot && !submitting;

    const submit = () => {
        if (!canSubmit) return;
        const newDay = toDate(day.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
        const pilotNote = options.pilotAssigned ? "\n\nYour current pilot will be released and we will find a pilot for the new date." : "";
        Alert.alert(
            "Change the date?",
            `From: ${options.currentDate}, ${options.currentSlot}\nTo: ${newDay}, ${slot}${pilotNote}`,
            [
                { text: "Go back", style: "cancel" },
                { text: fee > 0 ? `Pay ₹${fee}` : "Yes, change", onPress: fee > 0 ? startPayment : changeFree },
            ],
        );
    };

    const changeFree = async () => {
        setSubmitting(true);
        try {
            onRescheduled?.(await rescheduleBooking(bookingId, { date: day.date, slot }));
        } catch (e) {
            Alert.alert("Couldn't change the date", errorText(e, "Please try again"));
        } finally {
            setSubmitting(false);
        }
    };

    const startPayment = async () => {
        setSubmitting(true);
        try {
            const created = await createRescheduleOrder(bookingId, { date: day.date, slot });
            setOrder({ ...created, description: "Booking date change" });
        } catch (e) {
            Alert.alert("Couldn't start the payment", errorText(e, "Please try again"));
        } finally {
            setSubmitting(false);
        }
    };

    const handlePaid = async (payment) => {
        const razorpayOrderId = order.orderId;
        setOrder(null);
        setSubmitting(true);
        try {
            onRescheduled?.(await confirmReschedulePayment(bookingId, razorpayOrderId));
        } catch (e) {
            // The server keeps checking a paid fee, so never ask to pay again
            Alert.alert("Date change", paidErrorText(e, payment?.razorpay_payment_id));
            onClose();
        } finally {
            setSubmitting(false);
        }
    };

    if (order) {
        return (
            <RazorpayCheckout
                visible
                orderData={order}
                userInfo={{ name: booking?.name, email: booking?.email, mobile: booking?.mobile }}
                onSuccess={handlePaid}
                onFailure={(data) => {
                    setOrder(null);
                    Alert.alert("Payment failed", readable(data?.error?.description, "Your payment could not be processed."));
                }}
                onCancel={() => setOrder(null)}
            />
        );
    }

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={submitting ? undefined : onClose}>
            <Pressable style={styles.backdrop} onPress={submitting ? undefined : onClose} />
            <View style={[styles.sheet, { backgroundColor: bg, paddingBottom: insets.bottom + 16 }]}>
                <View style={[styles.handle, { backgroundColor: border }]} />
                <View style={styles.header}>
                    <Text style={[styles.title, { color: text }]}>Change date</Text>
                    <TouchableOpacity onPress={onClose} disabled={submitting} hitSlop={10}>
                        <Ionicons name="close" size={22} color={muted} />
                    </TouchableOpacity>
                </View>

                {!options && !loadError && <ActivityIndicator style={styles.center} color={BRAND_GOLD} />}

                {(loadError || (options && !options.canReschedule)) && (
                    <View style={styles.center}>
                        <Ionicons name="calendar-outline" size={36} color={muted} />
                        <Text style={[styles.blocked, { color: text }]}>{loadError || options.blockedReason}</Text>
                        <TouchableOpacity style={[styles.okBtn, { borderColor: border }]} onPress={onClose}>
                            <Text style={[styles.okText, { color: text }]}>Okay</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {options?.canReschedule && (
                    <>
                        <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
                            <View style={[styles.info, { backgroundColor: soft, borderColor: border }]}>
                                <Text style={[styles.label, { color: muted }]}>Booked for</Text>
                                <Text style={[styles.current, { color: text }]}>{options.currentDate}, {options.currentSlot}</Text>
                                <Text style={[styles.note, { color: muted }]}>{options.note}</Text>
                            </View>

                            <Text style={[styles.section, { color: text }]}>New date</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.days}>
                                {options.days.map((d) => {
                                    const on = day?.date === d.date;
                                    const date = toDate(d.date);
                                    return (
                                        <TouchableOpacity
                                            key={d.date}
                                            onPress={() => {
                                                setDay(d);
                                                if (!d.slots.includes(slot)) setSlot(null);
                                            }}
                                            style={[styles.day, { borderColor: on ? BRAND_GOLD : border, backgroundColor: on ? picked : bg }]}
                                        >
                                            <Text style={[styles.dayName, { color: muted }]}>{date.toLocaleDateString("en-US", { weekday: "short" })}</Text>
                                            <Text style={[styles.dayNum, { color: text }]}>{date.getDate()}</Text>
                                            <Text style={[styles.dayName, { color: muted }]}>{date.toLocaleDateString("en-US", { month: "short" })}</Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </ScrollView>

                            {day && (
                                <>
                                    <Text style={[styles.section, { color: text }]}>New time</Text>
                                    <TimeSlotPicker slots={day.slots} value={slot} onChange={setSlot} />
                                </>
                            )}
                        </ScrollView>

                        <TouchableOpacity style={[styles.submit, !canSubmit && styles.disabled]} onPress={submit} disabled={!canSubmit}>
                            {submitting
                                ? <ActivityIndicator color="#111827" />
                                : <Text style={styles.submitText}>{fee > 0 ? `Pay ₹${fee} and change date` : "Change date"}</Text>}
                        </TouchableOpacity>
                        {fee > 0 && (
                            <RefundPolicyNote
                                onBeforeOpen={submitting ? undefined : onClose}
                                style={{ marginTop: 8 }}
                            />
                        )}
                    </>
                )}
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)" },
    sheet: { maxHeight: "85%", borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingHorizontal: 18, paddingTop: 8 },
    handle: { alignSelf: "center", width: 40, height: 4, borderRadius: 2, marginBottom: 10 },
    header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
    title: { fontSize: 18, fontWeight: "800" },
    center: { alignItems: "center", paddingVertical: 28, gap: 12 },
    blocked: { fontSize: 14, textAlign: "center", lineHeight: 20, paddingHorizontal: 12 },
    okBtn: { height: 46, borderRadius: 12, borderWidth: 1, justifyContent: "center", paddingHorizontal: 28 },
    okText: { fontSize: 15, fontWeight: "700" },
    body: { flexGrow: 0 },
    info: { borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 18 },
    label: { fontSize: 12.5 },
    current: { fontSize: 15, fontWeight: "800", marginTop: 2 },
    note: { fontSize: 12.5, lineHeight: 18, marginTop: 8 },
    section: { fontSize: 15, fontWeight: "800", marginBottom: 10 },
    days: { gap: 8, paddingBottom: 18 },
    day: { width: 64, borderWidth: 1.5, borderRadius: 12, paddingVertical: 10, alignItems: "center" },
    dayName: { fontSize: 12, fontWeight: "600" },
    dayNum: { fontSize: 18, fontWeight: "800", marginVertical: 2 },
    submit: { height: 52, borderRadius: 12, backgroundColor: BRAND_GOLD, alignItems: "center", justifyContent: "center", marginTop: 12 },
    submitText: { color: "#111827", fontSize: 15, fontWeight: "800" },
    disabled: { opacity: 0.45 },
});
