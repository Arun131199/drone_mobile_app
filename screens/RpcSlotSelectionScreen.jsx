import React, { useEffect, useState } from "react";

import {
    View,
    Text,
    TouchableOpacity,
    FlatList,
    Alert,
    ActivityIndicator,
    StyleSheet,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
    createRpcPaymentOrder,
    getRpcSlots,
    selectRpcSlot,
    verifyRpcPayment,
} from "../service/rpcApi";
import RazorpayCheckout from "../components/RazorpayCheckout";

const PRIMARY_COLOR = "#4F46E5";
const DEFAULT_HOLD_MINUTES = 15;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "2026-10-05" -> "05 Oct 2026"
const formatBatchDate = (value) => {
    if (!value || typeof value !== "string") return "";
    const [y, m, d] = value.split("-");
    const month = MONTHS[Number(m) - 1];
    if (!y || !month || !d) return value;
    return `${d} ${month} ${y}`;
};

const RpcSlotSelectionScreen = ({ route, navigation }) => {
    const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const { enrollmentId, userInfo } = route.params;
    const [slots, setSlots] = useState([]);
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState("");
    const [heldSlotId, setHeldSlotId] = useState(null);
    const [holdMinutes, setHoldMinutes] = useState(DEFAULT_HOLD_MINUTES);
    const [alreadyPaid, setAlreadyPaid] = useState(false);
    const [paymentVisible, setPaymentVisible] = useState(false);
    const [paymentOrder, setPaymentOrder] = useState(null);

    useEffect(() => {
        loadSlots();
    }, []);

    const formatBatchDateWithDay = (value) => {
        if (!value || typeof value !== "string") return "";
        const [y, m, d] = value.split("-").map(Number);
        if (!y || !m || !d) return value;
        return ` ${String(d).padStart(2, "0")} ${MONTHS[m - 1]} ${y}`;
    };

    const loadSlots = async () => {
        try {
            setLoading(true);
            setError("");
            const response = await getRpcSlots();
            const slotData = Array.isArray(response?.data) ? response.data : [];
            setSlots(slotData);
        } catch (err) {
          
            setError(
                err?.response?.data?.message ||
                "Unable to load available batches"
            );
            setSlots([]);
        } finally {
            setLoading(false);
        }
    };

    const goToMyCourses = () =>
        navigation.navigate("MyCourses", {
            rpcBooking: {
                enrollmentId,
                userInfo,
                slot: selectedSlot,
                status: "CONFIRMED",
            },
        });

    // Step 1: hold the seat.  Step 2: start the payment.
    const handleConfirm = async () => {

        if (!selectedSlot) {
            Alert.alert(
                "Select Batch",
                "Please select a batch first."
            );
            return;
        }

        try {
            setProcessing(true);

            const reserve = await selectRpcSlot(enrollmentId, selectedSlot.id);

            if (!reserve?.success) {
                Alert.alert("Batch Unavailable", reserve?.message || "This batch is no longer available.");
                setSelectedSlot(null);
                await loadSlots();
                return;
            }

            const info = reserve?.data || {};
            setHeldSlotId(selectedSlot.id);
            if (info.holdMinutes) {
                setHoldMinutes(info.holdMinutes);
            }

            // Student had already paid earlier: the batch is confirmed now
            if (info.paymentRequired === false) {
                Alert.alert(
                    "Booking Confirmed",
                    "Your RPC batch has been successfully selected.",
                    [{ text: "OK", onPress: goToMyCourses }]
                );
                return;
            }

            const paymentResponse = await createRpcPaymentOrder(enrollmentId);
            const paymentData = paymentResponse?.data;

            if (!paymentData?.razorpayOrderId || !paymentData?.keyId) {
                throw new Error(paymentResponse?.message || "Unable to start the payment. Please try again.");
            }

            setPaymentOrder({
                orderId: paymentData.razorpayOrderId,
                keyId: paymentData.keyId,
                amount: paymentData.amount,
                currency: paymentData.currency || "INR",
            });
            setPaymentVisible(true);

        } catch (err) {
        
            const status = err?.response?.status;
            Alert.alert(
                "Booking Failed",
                err?.response?.data?.message || err?.message || "Unable to reserve this batch."
            );

            // Batch got full / removed meanwhile: refresh the list
            if (status === 400 || status === 404 || status === 409) {
                setSelectedSlot(null);
                setHeldSlotId(null);
                await loadSlots();
            }
        } finally {
            setProcessing(false);
        }
    };

    const handlePaymentSuccess = async (paymentData) => {
        try {
            setPaymentVisible(false);
            setProcessing(true);

            const verifyResponse = await verifyRpcPayment({
                enrollmentId,
                razorpayOrderId: paymentData.razorpay_order_id,
                razorpayPaymentId: paymentData.razorpay_payment_id,
                razorpaySignature: paymentData.razorpay_signature,
            });

            if (!verifyResponse?.success) {
                throw new Error(verifyResponse?.message || "Payment verification failed.");
            }

            // Paid, but the held seat had expired in the meantime: choose a batch again (no second payment)
            if (verifyResponse?.data?.slotConfirmed === false) {
                setAlreadyPaid(true);
                setHeldSlotId(null);
                setSelectedSlot(null);
                Alert.alert(
                    "Payment Received",
                    "Your payment is successful, but your held seat expired. Please select a batch again."
                );
                await loadSlots();
                return;
            }

            Alert.alert(
                "Booking Confirmed",
                "Payment successful and your RPC batch is confirmed.",
                [{ text: "OK", onPress: goToMyCourses }]
            );
        } catch (err) {
            Alert.alert(
                "Payment Verification Failed",
                err?.response?.data?.message || err?.message || "Unable to verify the payment."
            );
        } finally {
            setProcessing(false);
        }
    };

    const handlePaymentFailure = () => {
        setPaymentVisible(false);
        setProcessing(false);
        Alert.alert(
            "Payment Failed",
            `Your batch is held for ${holdMinutes} minutes. Tap "Pay Now" to try again.`
        );
    };

    const handlePaymentCancel = () => {
        setPaymentVisible(false);
        setProcessing(false);
        Alert.alert(
            "Payment Cancelled",
            `Your batch is held for ${holdMinutes} minutes. Tap "Pay Now" to complete the payment.`
        );
    };

    const renderSlot = ({ item }) => {
        const isSelected = selectedSlot?.id === item.id;
        const availableSeats = item.availableSeats ?? ((item.maxStudents ?? 0) - (item.bookedStudents ?? 0));
        const isFull = availableSeats <= 0 || item.status === "FULL";
        // The seat held for this student is counted as booked, but the student can still pick it
        const isHeldByMe = heldSlotId === item.id;
        const disabled = isFull && !isHeldByMe;
        return (

            <TouchableOpacity
                activeOpacity={0.8}
                disabled={disabled || processing}
                onPress={() =>
                    setSelectedSlot(item)
                }
                style={[
                    styles.slotCard,

                    isSelected &&
                    styles.selectedCard,

                    disabled &&
                    styles.fullCard,
                ]}
            >
                <View style={styles.slotInfo}>
                    <View style={styles.dayBadge}>
                        <Text style={styles.dayBadgeText}>
                            {item.batchName || item.batchDay}
                        </Text>
                    </View>


                    <View style={styles.dateContainer}>
                        <Text style={styles.batchDay}>
                            {formatBatchDateWithDay(item.batchDate)}
                        </Text>
                        <Text style={styles.date}>
                            {formatBatchDate(item.batchDay)}
                        </Text>
                    </View>
                </View>

                <View style={styles.seatContainer}>
                    <Text
                        style={[
                            styles.seatText,
                            disabled && styles.fullText,
                        ]}
                    >
                        {isHeldByMe
                            ? "HELD FOR YOU"
                            : isFull
                                ? "FULL"
                                : `${availableSeats} seats left`}
                    </Text>

                    <Text style={styles.bookedText}>
                        {item.bookedStudents ?? 0}/
                        {item.maxStudents ?? 5} booked
                    </Text>
                </View>
            </TouchableOpacity>
        );
    };

    const buttonLabel = () => {
        if (!selectedSlot) return "Select a Batch";
        if (alreadyPaid) return "Confirm Batch";
        if (heldSlotId && selectedSlot.id === heldSlotId) return "Pay Now";
        return "Reserve & Pay";
    };

    if (loading) {
        return (
            <SafeAreaView
                style={styles.safeArea}
                edges={["top", "bottom"]}
            >
                <View style={styles.loadingContainer}>
                    <ActivityIndicator
                        size="large"
                        color={PRIMARY_COLOR}
                    />
                    <Text style={styles.loadingText}>
                        Loading available batches...
                    </Text>
                </View>
            </SafeAreaView>
        );
    }

    return (

        <SafeAreaView
            style={styles.safeArea}
            edges={["top", "bottom"]}
        >
            <View style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.title}>
                        Select Your RPC Batch
                    </Text>
                    <Text style={styles.subtitle}>
                        {alreadyPaid
                            ? "Payment completed. Select a Monday or Thursday batch."
                            : `Select a Monday or Thursday batch, then complete the payment. Your seat is held for ${holdMinutes} minutes while you pay.`}
                    </Text>
                </View>

                {error ? (
                    <View style={styles.errorBox}>
                        <Text style={styles.errorTitle}>
                            Unable to load batches
                        </Text>
                        <Text style={styles.errorText}>
                            {error}
                        </Text>
                        <TouchableOpacity
                            style={styles.retryButton}
                            onPress={loadSlots}
                        >
                            <Text style={styles.retryText}>
                                Retry
                            </Text>
                        </TouchableOpacity>
                    </View>

                ) : (

                    <FlatList
                        data={slots}
                        keyExtractor={(item) =>
                            String(item.id)
                        }
                        renderItem={renderSlot}
                        extraData={[selectedSlot, heldSlotId, processing]}

                        showsVerticalScrollIndicator={false}

                        contentContainerStyle={[
                            styles.listContent,

                            slots.length === 0 &&
                            styles.emptyListContent,
                        ]}

                        ListEmptyComponent={
                            <View style={styles.empty}>
                                <Text style={styles.emptyTitle}>
                                    No available batches
                                </Text>
                                <Text style={styles.emptyText}>
                                    There are currently no
                                    available Monday or Thursday
                                    batches.
                                </Text>
                                <TouchableOpacity
                                    style={styles.retryButton}
                                    onPress={loadSlots}
                                >
                                    <Text style={styles.retryText}>
                                        Refresh
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        }
                    />

                )}
                <View style={styles.bottomContainer}>
                    <TouchableOpacity
                        disabled={!selectedSlot || processing}
                        onPress={handleConfirm}
                        style={[
                            styles.confirmButton,

                            (!selectedSlot || processing) &&
                            styles.disabledButton,
                        ]}
                    >

                        {processing ? (

                            <ActivityIndicator
                                color="#fff"
                            />

                        ) : (

                            <Text style={styles.confirmText}>
                                {buttonLabel()}
                            </Text>

                        )}
                    </TouchableOpacity>
                </View>
            </View>

            <RazorpayCheckout
                visible={paymentVisible}
                orderData={paymentOrder}
                userInfo={{
                    name: userInfo?.name || "",
                    email: userInfo?.email || "",
                    mobile: userInfo?.mobile || "",
                }}
                onSuccess={handlePaymentSuccess}
                onFailure={handlePaymentFailure}
                onCancel={handlePaymentCancel}
            />
        </SafeAreaView>
    );
};


export default RpcSlotSelectionScreen;


const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },

    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },

    header: {
        paddingHorizontal: 20,
        paddingTop: 18,
        paddingBottom: 12,
    },

    title: {
        fontSize: 24,
        fontWeight: "700",
        color: "#111827",
        marginBottom: 8,
    },

    subtitle: {
        fontSize: 14,
        lineHeight: 21,
        color: "#6B7280",
    },

    listContent: {
        paddingHorizontal: 20,
        paddingTop: 8,
        paddingBottom: 110,
    },

    emptyListContent: {
        flexGrow: 1,
        justifyContent: "center",
    },

    slotCard: {
        minHeight: 88,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E5E7EB",
        borderRadius: 16,
        paddingHorizontal: 16,
        paddingVertical: 14,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },

    selectedCard: {
        borderColor: PRIMARY_COLOR,
        backgroundColor: "#EEF2FF",
        borderWidth: 2,
    },

    fullCard: {
        opacity: 0.5,
        backgroundColor: "#F3F4F6",
    },

    slotInfo: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
    },

    dayBadge: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: "#EEF2FF",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 12,
    },

    dayBadgeText: {
        fontSize: 20,
        fontWeight: "800",
        color: PRIMARY_COLOR,
    },

    dateContainer: {
        flex: 1,
    },

    batchDay: {
        fontSize: 16,
        fontWeight: "700",
        color: "#111827",
    },

    date: {
        fontSize: 13,
        color: "#6B7280",
        marginTop: 4,
    },

    seatContainer: {
        alignItems: "flex-end",
        marginLeft: 10,
    },

    seatText: {
        fontSize: 13,
        fontWeight: "700",
        color: PRIMARY_COLOR,
    },

    fullText: {
        color: "#DC2626",
    },

    bookedText: {
        fontSize: 11,
        color: "#6B7280",
        marginTop: 4,
    },

    bottomContainer: {
        position: "absolute",
        left: 20,
        right: 20,
        bottom: 12,
        backgroundColor: "transparent",
    },

    confirmButton: {
        height: 54,
        borderRadius: 14,
        backgroundColor: PRIMARY_COLOR,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.12,
        shadowRadius: 6,

        elevation: 4,
    },

    disabledButton: {
        backgroundColor: "#9CA3AF",
    },

    confirmText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },

    loadingContainer: {
        flex: 1,

        justifyContent: "center",
        alignItems: "center",

        paddingHorizontal: 20,
    },


    loadingText: {
        marginTop: 14,

        fontSize: 14,
        color: "#6B7280",
    },

    errorBox: {
        marginHorizontal: 20,
        marginTop: 20,

        padding: 20,

        borderRadius: 16,

        backgroundColor: "#FEF2F2",
        borderWidth: 1,
        borderColor: "#FECACA",

        alignItems: "center",
    },

    errorTitle: {
        fontSize: 17,
        fontWeight: "700",
        color: "#991B1B",
        marginBottom: 6,
    },

    errorText: {
        fontSize: 13,
        lineHeight: 19,
        color: "#B91C1C",
        textAlign: "center",
    },

    retryButton: {
        marginTop: 14,

        paddingHorizontal: 20,
        paddingVertical: 10,

        borderRadius: 10,

        backgroundColor: PRIMARY_COLOR,
    },

    retryText: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "700",
    },

    empty: {
        alignItems: "center",

        paddingHorizontal: 30,
    },


    emptyTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#111827",
        marginBottom: 8,
    },


    emptyText: {
        fontSize: 13,
        lineHeight: 19,
        color: "#6B7280",
        textAlign: "center",
    },

});