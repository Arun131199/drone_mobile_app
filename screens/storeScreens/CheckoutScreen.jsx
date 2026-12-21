import { errorText, paidErrorText, readable } from "../../utils/errorText";
import { ScrollView, Text, View, TextInput, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import RazorpayCheckout from "../../components/RazorpayCheckout";
import RefundPolicyNote from "../../components/RefundPolicyNote";
import { createRazorpayOrder, verifyRazorpayPayment } from "../../service/paymentApi";
import { placeOrder } from "../../service/productApi";
import { checkCoupon, COUPON_TARGET } from "../../service/couponApi";
import { useTheme } from "../../contexts/ThemeContext";
import { removeFromCart } from "../../redux/cartActions";
import TrackedTouchable from "../../components/TrackedTouchable";
import { Analytics } from "../../service/analytics";

export default function CheckoutScreen() {
    const navigation = useNavigation();
    const route = useRoute();
    const { items = [], totalPrice = 0, shippingPrice = 0, addressId } = route.params || {};
    const dispatch = useDispatch();
    const { colors } = useTheme();
    const currentUser = useSelector((state) => state.auth.user);
    const currentAddress = useSelector((state) => state.address.addressItem);
    const selectedAddress = currentAddress.find((a) => a.id === addressId) || currentAddress[0];

    const [paymentMethod, setPaymentMethod] = useState("RAZORPAY");
    const [processing, setProcessing] = useState(false);
    const [razorpayVisible, setRazorpayVisible] = useState(false);
    const [razorpayOrder, setRazorpayOrder] = useState(null);

    // Coupon state
    const [couponInput, setCouponInput] = useState("");
    const [appliedCoupon, setAppliedCoupon] = useState(null); // { code, discountAmount, finalAmount, discountPercent }
    const [couponLoading, setCouponLoading] = useState(false);
    const [couponError, setCouponError] = useState("");

    const originalAmount = Number(totalPrice) || 0;
    // Delivery charge is not discounted: a coupon only lowers the price of the items (the server does the same)
    const shippingAmount = Math.max(0, Number(shippingPrice) || 0);
    const itemsAmount = Math.max(0, originalAmount - shippingAmount);
    // The server works out the discount (percent or flat); it checks it again when the order is placed
    const discountAmount = Math.min(itemsAmount, Number(appliedCoupon?.discountAmount) || 0);
    const payableAmount = itemsAmount - discountAmount + shippingAmount;

    const trackItems = items.map((item) => ({
        item_id: String(item.id),
        item_name: item.name || "",
        price: Number(item.price) || 0,
        quantity: item.quantity || 1,
    }));

    useEffect(() => {
        Analytics.logBeginCheckout(payableAmount, trackItems);
    }, []);

    const handleApplyCoupon = async () => {
        const code = couponInput.trim();
        if (!code) {
            setCouponError("Please enter a coupon code");
            return;
        }

        setCouponLoading(true);
        setCouponError("");
        try {
            const quote = await checkCoupon(code, COUPON_TARGET.PRODUCT, itemsAmount);
            const couponData = {
                ...quote,
                discountPercent: itemsAmount > 0 ? Math.round((quote.discountAmount * 100) / itemsAmount) : 0,
            };
            setAppliedCoupon(couponData);
            Analytics.logEvent("product_coupon_applied", {
                coupon_code: couponData.code,
                discount_percent: couponData.discountPercent,
            });
        } catch (error) {
            setAppliedCoupon(null);
            setCouponError(
                errorText(error, "Invalid or expired coupon code")
            );
        } finally {
            setCouponLoading(false);
        }
    };

    const handleRemoveCoupon = () => {
        setAppliedCoupon(null);
        setCouponInput("");
        setCouponError("");
    };

    const buildOrderPayload = (paymentInfo) => ({
        userId: currentUser?.id,
        customerName: selectedAddress?.fullName,
        customerEmail: currentUser?.email,
        customerMobile: selectedAddress?.mobile,
        addressId: selectedAddress?.id,
        items: items.map((item) => ({ productId: item.id, quantity: item.quantity || 1 })),
        couponCode: appliedCoupon?.code || null,
        discountPercent: appliedCoupon?.discountPercent || 0,
        discountAmount,
        originalAmount,
        finalAmount: payableAmount,
        totalAmount: payableAmount,
        paymentType: paymentInfo?.paymentType || "RAZORPAY",
        paymentId: paymentInfo?.paymentId,
        paymentReference: paymentInfo?.paymentReference,
        specialInstructions: "",
    });

    const finalizeOrder = async (paymentInfo) => {
        setProcessing(true);
        try {
            const res = await placeOrder(buildOrderPayload(paymentInfo));
            if (res?.success) {
                Analytics.logPurchase(
                    String(res.data?.orderId ?? "unknown"),
                    Number(res.data?.totalAmount ?? payableAmount) || 0,
                    trackItems
                );
                items.forEach((item) => dispatch(removeFromCart({ id: item.id, type: item.type ?? "product" })));
                setAppliedCoupon(null);
                setCouponInput("");
                navigation.reset({
                    index: 0,
                    routes: [
                        { name: "MainTabs" },
                        { name: "OrderConfirmation", params: { order: res.data } },
                    ],
                });
            } else {
                Analytics.logEvent("order_failed", {
                    payment_type: paymentInfo?.paymentType || "RAZORPAY",
                });
                Alert.alert("Order Failed", res?.message || "Could not place order. Please try again.");
            }
        } catch (error) {
            Analytics.logEvent("order_failed", {
                payment_type: paymentInfo?.paymentType || "RAZORPAY",
            });
            Alert.alert(
                "Order Failed",
                paymentInfo?.paymentId
                    ? paidErrorText(error, paymentInfo.paymentId)
                    : errorText(error, "Could not place order. Please try again.")
            );
        } finally {
            setProcessing(false);
        }
    };

    const handleRazorpayOrder = async () => {
        if (!selectedAddress) {
            Alert.alert("Address Required", "Please select a delivery address first");
            return;
        }
        setProcessing(true);
        try {
            const res = await createRazorpayOrder(
                payableAmount,
                {
                    name: selectedAddress?.fullName,
                    email: currentUser?.email,
                    phone: selectedAddress?.mobile,
                    address: `${selectedAddress?.address}, ${selectedAddress?.city}`,
                },
                "PRODUCT",
                `PRODUCT_${currentUser?.id}`
            );
            if (res?.success) {
                const paymentOrder = {
                    keyId: res.keyId,
                    orderId: res.razorpayOrderId,
                    amount: res.amount,
                    currency: res.currency || "INR",
                };

                setRazorpayOrder(paymentOrder);
                setRazorpayVisible(true);
                Analytics.logEvent("payment_initiated", {
                    payment_type: "RAZORPAY",
                    value: payableAmount,
                });
            } else {
                Alert.alert("Error", res?.message || "Failed to initiate payment");
            }
        } catch (error) {
            console.warn("product payment init failed:", error?.response?.status);
            Alert.alert(
                "Error",
                errorText(error, "Failed to initiate payment. Please try again.")
            );
        } finally {
            setProcessing(false);
        }
    };

    const handlePaymentSuccess = async (data) => {
        setRazorpayVisible(false);
        setProcessing(true);
        try {
            const verifyRes = await verifyRazorpayPayment(
                {
                    razorpay_order_id: data.razorpay_order_id,
                    razorpay_payment_id: data.razorpay_payment_id,
                    razorpay_signature: data.razorpay_signature,
                },
                "PRODUCT",
                `PRODUCT_${currentUser?.id}`
            );

            if (verifyRes?.success) {
                await finalizeOrder({
                    paymentType: "RAZORPAY",
                    paymentId: data.razorpay_payment_id,
                    paymentReference: data.razorpay_order_id,
                });
            } else {
                Analytics.logEvent("payment_verify_failed", { payment_type: "RAZORPAY" });
                Alert.alert("Payment Verification Failed", paidErrorText(null, data?.razorpay_payment_id));
                setProcessing(false);
            }
        } catch (error) {
            Analytics.logEvent("payment_verify_failed", { payment_type: "RAZORPAY" });
            Alert.alert("Payment Verification Failed", paidErrorText(null, data?.razorpay_payment_id));
            setProcessing(false);
        }
    };

    const handlePaymentFailure = (data) => {
        setRazorpayVisible(false);
        Analytics.logEvent("payment_failed", {
            payment_type: "RAZORPAY",
            error_code: String(data?.error?.code || "unknown"),
        });
        Alert.alert("Payment Failed", readable(data?.error?.description, "Your payment could not be processed."));
    };

    const handlePaymentCancel = () => {
        setRazorpayVisible(false);
        Analytics.logEvent("payment_cancelled", { payment_type: "RAZORPAY" });
    };

    // Products are paid online only (no cash on delivery)
    const handlePayNow = () => {
        handleRazorpayOrder();
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.header}>
                    <TrackedTouchable
                        trackName="checkout_back_tap"
                        onPress={() => navigation.goBack()}
                    >
                        <Ionicons name="chevron-back" size={26} color={colors.text} />
                    </TrackedTouchable>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>Checkout</Text>
                    <View style={{ width: 26 }} />
                </View>

                <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Delivery Address</Text>
                    {selectedAddress ? (
                        <View style={styles.addressCard}>
                            <Text style={[styles.addressName, { color: colors.text }]}>{selectedAddress.fullName} · {selectedAddress.mobile}</Text>
                            <Text style={[styles.addressText, { color: colors.textSecondary }]}>
                                {selectedAddress.address}, {selectedAddress.city}, {selectedAddress.state} - {selectedAddress.postalCode}
                            </Text>
                        </View>
                    ) : (
                        <Text style={styles.warningText}>No address selected. Please go back and add one.</Text>
                    )}
                </View>

                {/* ---------- COUPON SECTION ---------- */}
                <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Apply Coupon</Text>
                    <View style={styles.couponRow}>
                        <View style={[styles.couponInputBox, { backgroundColor: colors.background, borderColor: colors.border }]}>
                            <Ionicons name="pricetag-outline" size={18} color={colors.textSecondary} />
                            <TextInput
                                style={[styles.couponInput, { color: colors.text }]}
                                value={couponInput}
                                onChangeText={(text) => {
                                    setCouponInput(text);
                                    if (couponError) setCouponError("");
                                }}
                                placeholder="Enter coupon code"
                                placeholderTextColor={colors.textSecondary}
                                autoCapitalize="characters"
                                editable={!appliedCoupon && !couponLoading}
                            />
                        </View>

                        {appliedCoupon ? (
                            <TouchableOpacity
                                style={styles.removeCouponBtn}
                                onPress={handleRemoveCoupon}
                                activeOpacity={0.8}
                            >
                                <Text style={styles.removeCouponText}>Remove</Text>
                            </TouchableOpacity>
                        ) : (
                            <TouchableOpacity
                                style={[styles.applyCouponBtn, couponLoading && { opacity: 0.6 }]}
                                onPress={handleApplyCoupon}
                                disabled={couponLoading}
                                activeOpacity={0.8}
                            >
                                {couponLoading ? (
                                    <ActivityIndicator size="small" color="#fff" />
                                ) : (
                                    <Text style={styles.applyCouponText}>Apply</Text>
                                )}
                            </TouchableOpacity>
                        )}
                    </View>

                    {!!couponError && (
                        <Text style={styles.couponErrorText}>{couponError}</Text>
                    )}

                    {appliedCoupon && (
                        <View style={styles.couponAppliedBadge}>
                            <Ionicons name="checkmark-circle" size={16} color="#059669" />
                            <Text style={styles.couponAppliedText}>
                                {appliedCoupon.code} applied (you save ₹{discountAmount.toLocaleString("en-IN")})
                            </Text>
                        </View>
                    )}
                </View>

                <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Order Summary</Text>
                    {items.map((item) => (
                        <View key={item.id} style={[styles.itemRow, { borderBottomColor: colors.border }]}>
                            <Text style={[styles.itemName, { color: colors.text }]} numberOfLines={1}>{item.name} × {item.quantity || 1}</Text>
                            <Text style={[styles.itemPrice, { color: colors.text }]}>₹{(item.price * (item.quantity || 1)).toFixed(2)}</Text>
                        </View>
                    ))}

                    <View style={[styles.itemRow, { borderBottomColor: colors.border }]}>
                        <Text style={[styles.itemName, { color: colors.textSecondary }]}>Shipping</Text>
                        <Text style={[styles.itemPrice, { color: shippingAmount ? colors.text : "#059669" }]}>
                            {shippingAmount ? `₹${shippingAmount.toFixed(2)}` : "Free"}
                        </Text>
                    </View>

                    {appliedCoupon && (
                        <>
                            <View style={styles.summaryMetaRow}>
                                <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>Original Amount</Text>
                                <Text style={styles.strikeText}>₹{originalAmount.toLocaleString("en-IN")}</Text>
                            </View>
                            <View style={styles.summaryMetaRow}>
                                <Text style={styles.discountLabel}>Discount ({appliedCoupon.code})</Text>
                                <Text style={styles.discountValue}>-₹{discountAmount.toLocaleString("en-IN")}</Text>
                            </View>
                        </>
                    )}

                    <View style={[styles.totalRow, { borderTopColor: colors.border }]}>
                        <Text style={[styles.totalLabel, { color: colors.text }]}>Total Amount</Text>
                        <View style={styles.totalPriceRight}>
                            {appliedCoupon && (
                                <Text style={styles.strikeText}>₹{originalAmount.toLocaleString("en-IN")}</Text>
                            )}
                            <Text style={styles.totalValue}>₹{payableAmount.toLocaleString("en-IN")}</Text>
                        </View>
                    </View>
                </View>

                <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Payment Method</Text>
                    <TrackedTouchable
                        trackName="select_payment_online_tap"
                        style={[styles.paymentOption, { backgroundColor: colors.background, borderColor: colors.border }, paymentMethod === "RAZORPAY" && styles.paymentOptionActive]}
                        onPress={() => setPaymentMethod("RAZORPAY")}
                    >
                        <Ionicons name="card-outline" size={22} color={paymentMethod === "RAZORPAY" ? "#eab308" : colors.textSecondary} />
                        <View style={{ flex: 1, marginLeft: 12 }}>
                            <Text style={[styles.paymentTitle, { color: colors.text }]}>Pay Online</Text>
                            <Text style={[styles.paymentSubtitle, { color: colors.textSecondary }]}>UPI, Card, Netbanking, Wallet</Text>
                        </View>
                        <Ionicons
                            name={paymentMethod === "RAZORPAY" ? "radio-button-on" : "radio-button-off"}
                            size={22}
                            color={paymentMethod === "RAZORPAY" ? "#eab308" : colors.border}
                        />
                    </TrackedTouchable>
                </View>
            </ScrollView>

            <View style={[styles.footer, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
                <TrackedTouchable
                    trackName="pay_now_tap"
                    trackParams={{ payment_method: paymentMethod, value: payableAmount }}
                    style={[styles.payButton, processing && { opacity: 0.6 }]}
                    onPress={handlePayNow}
                    disabled={processing || !selectedAddress}
                >
                    {processing ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.payButtonText}>
                            {paymentMethod === "COD"
                                ? `Place Order · ₹${payableAmount.toLocaleString("en-IN")}`
                                : `Pay ₹${payableAmount.toLocaleString("en-IN")}`}
                        </Text>
                    )}
                </TrackedTouchable>
                <RefundPolicyNote
                    prefix={paymentMethod === "COD" ? "By placing this order, you agree to our" : "By paying, you agree to our"}
                    color={colors.textSecondary}
                    style={styles.refundNote}
                />
            </View>

            <RazorpayCheckout
                visible={razorpayVisible}
                orderData={razorpayOrder}
                userInfo={{ name: selectedAddress?.fullName, email: currentUser?.email, mobile: selectedAddress?.mobile }}
                onSuccess={handlePaymentSuccess}
                onFailure={handlePaymentFailure}
                onCancel={handlePaymentCancel}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F8FAFC" },
    content: { padding: 16, paddingBottom: 40 },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 16,
    },
    headerTitle: { fontSize: 18, fontWeight: "700", color: "#1F2937" },
    section: {
        backgroundColor: "#fff",
        borderRadius: 14,
        padding: 16,
        marginBottom: 16,
    },
    sectionTitle: { fontSize: 15, fontWeight: "700", color: "#1F2937", marginBottom: 10 },
    addressCard: { gap: 4 },
    addressName: { fontSize: 14, fontWeight: "600", color: "#111827" },
    addressText: { fontSize: 13, color: "#6B7280" },
    warningText: { fontSize: 13, color: "#EF4444" },
    couponRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    couponInputBox: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 10,
        height: 44,
    },
    couponInput: {
        flex: 1,
        marginLeft: 8,
        fontSize: 14,
        fontWeight: "600",
    },
    applyCouponBtn: {
        height: 44,
        paddingHorizontal: 16,
        borderRadius: 10,
        backgroundColor: "#eab308",
        justifyContent: "center",
        alignItems: "center",
    },
    applyCouponText: {
        color: "#fff",
        fontWeight: "700",
        fontSize: 13,
    },
    removeCouponBtn: {
        height: 44,
        paddingHorizontal: 12,
        borderRadius: 10,
        backgroundColor: "#FEE2E2",
        justifyContent: "center",
        alignItems: "center",
    },
    removeCouponText: {
        color: "#DC2626",
        fontWeight: "700",
        fontSize: 13,
    },
    couponErrorText: {
        color: "#DC2626",
        fontSize: 12,
        marginTop: 6,
    },
    couponAppliedBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        marginTop: 8,
        backgroundColor: "#ECFDF5",
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        alignSelf: "flex-start",
    },
    couponAppliedText: {
        color: "#059669",
        fontSize: 12,
        fontWeight: "700",
    },
    itemRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 6,
    },
    itemName: { fontSize: 13, color: "#374151", flex: 1, marginRight: 8 },
    itemPrice: { fontSize: 13, fontWeight: "600", color: "#111827" },
    summaryMetaRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 6,
    },
    metaLabel: { fontSize: 13 },
    strikeText: {
        fontSize: 13,
        color: "#9CA3AF",
        textDecorationLine: "line-through",
        fontWeight: "600",
    },
    discountLabel: { fontSize: 13, color: "#059669", fontWeight: "600" },
    discountValue: { fontSize: 13, color: "#059669", fontWeight: "700" },
    totalRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 10,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: "#F0F0F5",
    },
    totalLabel: { fontSize: 15, fontWeight: "700", color: "#1F2937" },
    totalPriceRight: {
        flexDirection: "row",
        alignItems: "baseline",
        gap: 8,
    },
    totalValue: { fontSize: 16, fontWeight: "700", color: "#eab308" },
    paymentOption: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#E5E7EB",
        borderRadius: 12,
        padding: 14,
        marginBottom: 10,
    },
    paymentOptionActive: {
        borderColor: "#eab308",
        backgroundColor: "#FFFBEB",
    },
    paymentTitle: { fontSize: 14, fontWeight: "600", color: "#1F2937" },
    paymentSubtitle: { fontSize: 12, color: "#6B7280", marginTop: 2 },
    refundNote: { marginTop: 10 },
    footer: {
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: "#E5E7EB",
        backgroundColor: "#fff",
    },
    payButton: {
        backgroundColor: "#eab308",
        paddingVertical: 15,
        borderRadius: 12,
        alignItems: "center",
    },
    payButtonText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});