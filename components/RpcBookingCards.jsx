import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, Linking, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { TrackedTouchableOpacity as TouchableOpacity } from "./TrackedTouchable";
import RazorpayCheckout from "./RazorpayCheckout";
import RefundPolicyNote from "./RefundPolicyNote";
import { createRpcPaymentOrder, getMyRpcBookings, verifyRpcPayment } from "../service/rpcApi";
import { errorText, paidErrorText } from "../utils/errorText";
import { formatDay, openRptoMap, rptoAddress, rupees } from "../utils/rpto";

/** The customer's paid RPC bookings: batch, RPTO and, after an initial payment, the balance to pay. */
export default function RpcBookingCards({ user, colors, search = "", onCount }) {
    const navigation = useNavigation();
    const [bookings, setBookings] = useState([]);
    const [paying, setPaying] = useState(null); // enrollmentId whose balance is being paid
    const [order, setOrder] = useState(null);

    const load = useCallback(async () => {
        if (!user?.id) return;
        try {
            const list = await getMyRpcBookings();
            setBookings(list);
            onCount?.(list.length);
        } catch {
            // The course list below still works
        }
    }, [user?.id, onCount]);

    useFocusEffect(useCallback(() => {
        load();
    }, [load]));

    const payBalance = async (booking) => {
        setPaying(booking.enrollmentId);
        try {
            const res = await createRpcPaymentOrder(booking.enrollmentId, "BALANCE");
            const data = res?.data;
            if (!data?.razorpayOrderId) throw new Error(res?.message || "Unable to start the payment. Please try again.");
            setOrder({ orderId: data.razorpayOrderId, keyId: data.keyId, amount: data.amount, currency: data.currency || "INR" });
        } catch (err) {
            setPaying(null);
            Alert.alert("Payment not started", errorText(err, "Unable to start the payment. Please try again."));
        }
    };

    const stop = (title, message) => {
        setOrder(null);
        setPaying(null);
        if (title) Alert.alert(title, message);
    };

    const onSuccess = async (payment) => {
        setOrder(null);
        try {
            const res = await verifyRpcPayment({
                enrollmentId: paying,
                razorpayOrderId: payment.razorpay_order_id,
                razorpayPaymentId: payment.razorpay_payment_id,
                razorpaySignature: payment.razorpay_signature,
            });
            if (!res?.success) throw new Error(res?.message || "Payment verification failed.");
            Alert.alert("Payment received", "Your balance is paid. Thank you!");
        } catch (err) {
            Alert.alert("Payment Verification Failed", paidErrorText(err, payment?.razorpay_payment_id));
        } finally {
            setPaying(null);
            load();
        }
    };

    const q = search.trim().toLowerCase();
    const shown = bookings.filter((b) => !q
        || ["rpc training", b.studentName, b.enrollmentId, b.batchName, b.rpto?.name, b.rpto?.city].some((v) => v?.toLowerCase().includes(q)));

    const Row = ({ label, value }) => (
        <View style={styles.row}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
            <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
        </View>
    );

    return (
        <>
            {shown.map((b) => {
                const due = Number(b.balance) > 0;
                const busy = paying === b.enrollmentId;
                return (
                    <View key={b.enrollmentId} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <View style={styles.head}>
                            <View style={styles.icon}><Ionicons name="airplane-outline" size={22} color="#fff" /></View>
                            <View style={{ flex: 1 }}>
                                <Text style={[styles.title, { color: colors.text }]}>RPC Training</Text>
                                <Text style={[styles.label, { color: colors.textSecondary }]}>{b.enrollmentId}</Text>
                            </View>
                            <Text style={[styles.pill, b.slotId ? styles.pillOk : styles.pillWait]}>
                                {b.slotId ? (b.status === "ENROLLED" ? "CONFIRMED" : b.status.replace(/_/g, " ")) : "CHOOSE BATCH"}
                            </Text>
                        </View>

                        <Row label="Student" value={b.studentName} />
                        {!!b.slotId && <Row label="Batch" value={`${b.batchName || ""} · ${formatDay(b.batchDate)}`} />}
                        {!!b.rpto && <Row label="RPTO" value={b.rpto.name} />}
                        {!!rptoAddress(b.rpto) && <Row label="Address" value={rptoAddress(b.rpto)} />}
                        <Row label="Paid" value={`${rupees(b.amountPaid)} of ${rupees(b.totalFee)}`} />
                        {due && <Row label="Balance" value={rupees(b.balance)} />}

                        {!!b.rpto && (
                            <View style={styles.links}>
                                {!!rptoAddress(b.rpto) && (
                                    <TouchableOpacity style={styles.link} onPress={() => openRptoMap(b.rpto)}>
                                        <Ionicons name="map-outline" size={15} color="#2563EB" />
                                        <Text style={styles.linkText}>View on map</Text>
                                    </TouchableOpacity>
                                )}
                                {!!b.rpto.phone && (
                                    <TouchableOpacity style={styles.link} onPress={() => Linking.openURL(`tel:${b.rpto.phone}`).catch(() => {})}>
                                        <Ionicons name="call-outline" size={15} color="#2563EB" />
                                        <Text style={styles.linkText}>Call RPTO</Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        )}

                        {!b.slotId && !!b.rpto && (
                            <TouchableOpacity
                                style={styles.button}
                                onPress={() => navigation.navigate("RpcSlotSelection", {
                                    enrollmentId: b.enrollmentId,
                                    rpto: b.rpto,
                                    alreadyPaid: true,
                                    userInfo: { name: user?.name, email: user?.email, mobile: user?.mobile },
                                })}
                            >
                                <Text style={styles.buttonText}>Choose your batch</Text>
                            </TouchableOpacity>
                        )}
                        {due && (
                            <>
                                <TouchableOpacity style={[styles.button, !!paying && { opacity: 0.6 }]} disabled={!!paying} onPress={() => payBalance(b)}>
                                    {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Pay balance {rupees(b.balance)}</Text>}
                                </TouchableOpacity>
                                <RefundPolicyNote />
                            </>
                        )}
                    </View>
                );
            })}

            <RazorpayCheckout
                visible={!!order}
                orderData={order}
                userInfo={{ name: user?.name || "", email: user?.email || "", mobile: user?.mobile || "" }}
                onSuccess={onSuccess}
                onFailure={() => stop("Payment Failed", "The balance is not paid. Please try again.")}
                onCancel={() => stop()}
            />
        </>
    );
}

const styles = StyleSheet.create({
    card: { borderWidth: 1, borderRadius: 16, padding: 16, marginBottom: 14 },
    head: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 8 },
    icon: { width: 42, height: 42, borderRadius: 12, backgroundColor: "#eab308", alignItems: "center", justifyContent: "center" },
    title: { fontSize: 16, fontWeight: "700" },
    pill: { fontSize: 10, fontWeight: "700", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, overflow: "hidden" },
    pillOk: { backgroundColor: "#DCFCE7", color: "#15803D" },
    pillWait: { backgroundColor: "#FEF3C7", color: "#B45309" },
    row: { flexDirection: "row", justifyContent: "space-between", gap: 16, paddingVertical: 4 },
    label: { fontSize: 13 },
    value: { fontSize: 13, fontWeight: "600", flexShrink: 1, textAlign: "right" },
    links: { flexDirection: "row", gap: 20, marginTop: 8 },
    link: { flexDirection: "row", alignItems: "center", gap: 5 },
    linkText: { color: "#2563EB", fontWeight: "600", fontSize: 13 },
    button: { marginTop: 12, backgroundColor: "#eab308", borderRadius: 10, paddingVertical: 12, alignItems: "center" },
    buttonText: { color: "#fff", fontWeight: "700", fontSize: 14 },
});
