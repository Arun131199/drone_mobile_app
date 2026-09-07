import { ScrollView, Text, View, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import RazorpayCheckout from "../../components/RazorpayCheckout";
import { createRazorpayOrder, verifyRazorpayPayment } from "../../service/paymentApi";
import { placeOrder } from "../../service/productApi";

export default function CheckoutScreen() {
    const navigation = useNavigation();
    const route = useRoute();
    const { items = [], totalPrice = 0, addressId } = route.params || {};

    const currentUser = useSelector((state) => state.auth.user);
    const currentAddress = useSelector((state) => state.address.addressItem);
    const selectedAddress = currentAddress.find((a) => a.id === addressId) || currentAddress[0];

    const [paymentMethod, setPaymentMethod] = useState("RAZORPAY");
    const [processing, setProcessing] = useState(false);
    const [razorpayVisible, setRazorpayVisible] = useState(false);
    const [razorpayOrder, setRazorpayOrder] = useState(null);

    console.log("CheckoutScreen - items:", items, "totalPrice:", totalPrice, "selectedAddress:", selectedAddress);

    const buildOrderPayload = (paymentInfo) => ({
        userId: currentUser?.id,
        customerName: selectedAddress?.fullName,
        customerEmail: currentUser?.email,
        customerMobile: selectedAddress?.mobile,
        addressId: selectedAddress?.id,
        items: items.map((item) => ({ productId: item.id, quantity: item.quantity || 1 })),
        paymentType: paymentInfo?.paymentType || "CASH_ON_DELIVERY",
        paymentId: paymentInfo?.paymentId,
        paymentReference: paymentInfo?.paymentReference,
        specialInstructions: "",
    });

    const finalizeOrder = async (paymentInfo) => {
        setProcessing(true);
        try {
            const res = await placeOrder(buildOrderPayload(paymentInfo));
            if (res?.success) {
                console.log("Order placed successfully:", res);
                navigation.reset({
                    index: 0,
                    routes: [{ name: "MainTabs" }],
                });
                Alert.alert("Order Placed!", res.message || "Your order has been placed successfully.");
            } else {
                Alert.alert("Order Failed", res?.message || "Could not place order. Please try again.");
            }
        } catch (error) {
            Alert.alert("Order Failed", error?.response?.data?.message || "Could not place order. Please try again.");
            console.log("Order placement error:", error);
        } finally {
            setProcessing(false);
        }
    };

    const handleCodOrder = () => {
        Alert.alert(
            "Confirm Order",
            `Pay ₹${totalPrice} on delivery. Proceed?`,
            [
                { text: "Cancel", style: "cancel" },
                { text: "Place Order", onPress: () => finalizeOrder({ paymentType: "CASH_ON_DELIVERY" }) },
            ]
        );
    };

    const handleRazorpayOrder = async () => {
        if (!selectedAddress) {
            Alert.alert("Address Required", "Please select a delivery address first");
            return;
        }
        setProcessing(true);
        try {
            const res = await createRazorpayOrder(totalPrice, {
                name: selectedAddress?.fullName,
                email: currentUser?.email,
                phone: selectedAddress?.mobile,
                address: `${selectedAddress?.address}, ${selectedAddress?.city}`,
            });
            if (res?.success) {
                setRazorpayOrder(res);
                setRazorpayVisible(true);
            } else {
                Alert.alert("Error", res?.message || "Failed to initiate payment");
            }
        } catch (error) {
            Alert.alert("Error", "Failed to initiate payment. Please try again.");
        } finally {
            setProcessing(false);
        }
    };

    const handlePaymentSuccess = async (data) => {
        setRazorpayVisible(false);
        setProcessing(true);
        try {
            const verifyRes = await verifyRazorpayPayment({
                razorpay_order_id: data.razorpay_order_id,
                razorpay_payment_id: data.razorpay_payment_id,
                razorpay_signature: data.razorpay_signature,
            });

            if (verifyRes?.success) {
                await finalizeOrder({
                    paymentType: "RAZORPAY",
                    paymentId: data.razorpay_payment_id,
                    paymentReference: data.razorpay_order_id,
                });
            } else {
                Alert.alert("Payment Verification Failed", "Please contact support if amount was deducted.");
                setProcessing(false);
            }
        } catch (error) {
            Alert.alert("Payment Verification Failed", "Please contact support if amount was deducted.");
            setProcessing(false);
        }
    };

    const handlePaymentFailure = (data) => {
        setRazorpayVisible(false);
        Alert.alert("Payment Failed", data?.error?.description || "Your payment could not be processed.");
    };

    const handlePaymentCancel = () => {
        setRazorpayVisible(false);
    };

    const handlePayNow = () => {
        if (paymentMethod === "COD") {
            handleCodOrder();
        } else {
            handleRazorpayOrder();
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Ionicons name="chevron-back" size={26} color="#1F2937" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Checkout</Text>
                    <View style={{ width: 26 }} />
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Delivery Address</Text>
                    {selectedAddress ? (
                        <View style={styles.addressCard}>
                            <Text style={styles.addressName}>{selectedAddress.fullName} · {selectedAddress.mobile}</Text>
                            <Text style={styles.addressText}>
                                {selectedAddress.address}, {selectedAddress.city}, {selectedAddress.state} - {selectedAddress.postalCode}
                            </Text>
                        </View>
                    ) : (
                        <Text style={styles.warningText}>No address selected. Please go back and add one.</Text>
                    )}
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Order Summary</Text>
                    {items.map((item) => (
                        <View key={item.id} style={styles.itemRow}>
                            <Text style={styles.itemName} numberOfLines={1}>{item.name} × {item.quantity || 1}</Text>
                            <Text style={styles.itemPrice}>₹{(item.price * (item.quantity || 1)).toFixed(2)}</Text>
                        </View>
                    ))}
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Total Amount</Text>
                        <Text style={styles.totalValue}>₹{totalPrice}</Text>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Payment Method</Text>
                    <TouchableOpacity
                        style={[styles.paymentOption, paymentMethod === "RAZORPAY" && styles.paymentOptionActive]}
                        onPress={() => setPaymentMethod("RAZORPAY")}
                    >
                        <Ionicons name="card-outline" size={22} color={paymentMethod === "RAZORPAY" ? "#eab308" : "#6B7280"} />
                        <View style={{ flex: 1, marginLeft: 12 }}>
                            <Text style={styles.paymentTitle}>Pay Online</Text>
                            <Text style={styles.paymentSubtitle}>UPI, Card, Netbanking, Wallet</Text>
                        </View>
                        <Ionicons
                            name={paymentMethod === "RAZORPAY" ? "radio-button-on" : "radio-button-off"}
                            size={22}
                            color={paymentMethod === "RAZORPAY" ? "#eab308" : "#D1D5DB"}
                        />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.paymentOption, paymentMethod === "COD" && styles.paymentOptionActive]}
                        onPress={() => setPaymentMethod("COD")}
                    >
                        <Ionicons name="cash-outline" size={22} color={paymentMethod === "COD" ? "#eab308" : "#6B7280"} />
                        <View style={{ flex: 1, marginLeft: 12 }}>
                            <Text style={styles.paymentTitle}>Cash on Delivery</Text>
                            <Text style={styles.paymentSubtitle}>Pay when your order arrives</Text>
                        </View>
                        <Ionicons
                            name={paymentMethod === "COD" ? "radio-button-on" : "radio-button-off"}
                            size={22}
                            color={paymentMethod === "COD" ? "#eab308" : "#D1D5DB"}
                        />
                    </TouchableOpacity>
                </View>
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.payButton, processing && { opacity: 0.6 }]}
                    onPress={handlePayNow}
                    disabled={processing || !selectedAddress}
                >
                    {processing ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.payButtonText}>
                            {paymentMethod === "COD" ? `Place Order · ₹${totalPrice}` : `Pay ₹${totalPrice}`}
                        </Text>
                    )}
                </TouchableOpacity>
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
    itemRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 6,
    },
    itemName: { fontSize: 13, color: "#374151", flex: 1, marginRight: 8 },
    itemPrice: { fontSize: 13, fontWeight: "600", color: "#111827" },
    totalRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 10,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: "#F0F0F5",
    },
    totalLabel: { fontSize: 15, fontWeight: "700", color: "#1F2937" },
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