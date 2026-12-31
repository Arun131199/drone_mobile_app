import { useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, View } from "react-native";
import { TrackedTouchableOpacity as TouchableOpacity } from "./TrackedTouchable";
import RazorpayCheckout from "./RazorpayCheckout";
import RefundPolicyNote from "./RefundPolicyNote";
import { createCoursePaymentOrder, verifyCoursePayment } from "../service/courseApi";
import { errorText, paidErrorText } from "../utils/errorText";
import { rupees } from "../utils/rpto";

/** What the customer paid for a course and, after an initial payment, the button to pay the rest. */
export default function CourseBalanceCard({ enrollment, user, colors }) {
    const [paid, setPaid] = useState(false);
    const [busy, setBusy] = useState(false);
    const [order, setOrder] = useState(null);
    if (enrollment?.paymentStatus !== "SUCCESS" || enrollment.totalFee == null) return null;

    const balance = paid ? 0 : Number(enrollment.balance || 0);
    const done = Number(enrollment.totalFee) - balance;

    const start = async () => {
        setBusy(true);
        try {
            const res = await createCoursePaymentOrder(enrollment.enrollmentId, { option: "BALANCE" });
            const data = res?.data;
            if (!data?.razorpayOrderId) throw new Error(res?.message || "Unable to start the payment. Please try again.");
            setOrder({ orderId: data.razorpayOrderId, keyId: data.keyId, amount: data.amount, currency: data.currency || "INR" });
        } catch (err) {
            setBusy(false);
            Alert.alert("Payment not started", errorText(err, "Unable to start the payment. Please try again."));
        }
    };

    const stop = () => {
        setOrder(null);
        setBusy(false);
    };

    const success = async (payment) => {
        setOrder(null);
        try {
            const res = await verifyCoursePayment({
                enrollmentId: enrollment.enrollmentId,
                razorpayOrderId: payment.razorpay_order_id,
                razorpayPaymentId: payment.razorpay_payment_id,
                razorpaySignature: payment.razorpay_signature,
            });
            if (!res?.success) throw new Error(res?.message || "Payment verification failed.");
            setPaid(true);
            Alert.alert("Payment received", "Your balance is paid. Thank you!");
        } catch (err) {
            Alert.alert("Payment Verification Failed", paidErrorText(err, payment?.razorpay_payment_id));
        } finally {
            setBusy(false);
        }
    };

    const row = (label, value, strong) => (
        <View style={styles.row}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
            <Text style={[styles.value, { color: strong ? "#B45309" : colors.text }]}>{value}</Text>
        </View>
    );

    return (
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.title, { color: colors.text }]}>Payment</Text>
            {row("Paid", `${rupees(done)} of ${rupees(enrollment.totalFee)}`)}
            {balance > 0 && row("Balance", rupees(balance), true)}
            {balance > 0 && (
                <>
                    <TouchableOpacity style={[styles.button, busy && { opacity: 0.6 }]} onPress={start} disabled={busy} accessibilityRole="button">
                        {busy ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>Pay balance {rupees(balance)}</Text>}
                    </TouchableOpacity>
                    <RefundPolicyNote />
                </>
            )}
            <RazorpayCheckout
                visible={!!order}
                orderData={order}
                userInfo={{ name: user?.name || "", email: user?.email || "", mobile: user?.mobile || "" }}
                onSuccess={success}
                onFailure={() => {
                    stop();
                    Alert.alert("Payment Failed", "The balance is not paid. Please try again.");
                }}
                onCancel={stop}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    card: { borderWidth: 1, borderRadius: 16, padding: 16, marginBottom: 16 },
    title: { fontSize: 16, fontWeight: "700", marginBottom: 6 },
    row: { flexDirection: "row", justifyContent: "space-between", gap: 16, paddingVertical: 4 },
    label: { fontSize: 14 },
    value: { fontSize: 14, fontWeight: "700" },
    button: { marginTop: 12, backgroundColor: "#eab308", borderRadius: 10, minHeight: 46, alignItems: "center", justifyContent: "center" },
    buttonText: { color: "#FFFFFF", fontWeight: "700", fontSize: 15 },
});
