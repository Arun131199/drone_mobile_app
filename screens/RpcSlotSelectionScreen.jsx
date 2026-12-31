import { errorText, paidErrorText } from "../utils/errorText";
import React, { useEffect, useState } from "react";

import {
    View, Text, FlatList, Alert, ActivityIndicator, StyleSheet, TextInput, KeyboardAvoidingView, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    TrackedTouchableOpacity as TouchableOpacity,
    trackAction,
} from "../components/TrackedTouchable";

import { SafeAreaView } from "react-native-safe-area-context";
import {
    getAddOnCourses,
    getCourseSlots,
    selectCourseSlot,
    createCoursePaymentOrder,
    verifyCoursePayment,
} from "../service/courseApi";
import {
    createRpcPaymentOrder,
    getRpcSlots,
    selectRpcSlot,
    verifyRpcPayment,
} from "../service/rpcApi";
import RazorpayCheckout from "../components/RazorpayCheckout";
import AddOnCourses from "../components/AddOnCourses";
import RefundPolicyNote from "../components/RefundPolicyNote";
import { openRptoMap, rptoAddress, rupees } from "../utils/rpto";
import { checkCoupon, COUPON_TARGET } from "../service/couponApi";
import { CLAIMED_COUPON_KEY } from "../components/WelcomeOfferPopup";

const PRIMARY_COLOR = "#4F46E5";
const DEFAULT_HOLD_MINUTES = 15;
const FIRST_SLOTS = 4;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const formatBatchDate = (value) => {
    if (!value || typeof value !== "string") return "";
    const [y, m, d] = value.split("-");
    const month = MONTHS[Number(m) - 1];
    if (!y || !month || !d) return value;
    return `${d} ${month} ${y}`;
};

const formatBatchDateWithDay = (value) => {
    if (!value || typeof value !== "string") return "";
    const [y, m, d] = value.split("-").map(Number);
    if (!y || !m || !d) return value;
    return ` ${String(d).padStart(2, "0")} ${MONTHS[m - 1]} ${y}`;
};

const getSlotId = (slot) => slot?.slotId ?? slot?.id;

const extractSlots = (response) => {
    if (Array.isArray(response)) return response;
    const candidates = [
        response?.data,
        response?.data?.data,
        response?.data?.slots,
        response?.data?.content,
        response?.slots,
        response?.content,
    ];
    for (const candidate of candidates) {
        if (Array.isArray(candidate)) return candidate;
    }
    return [];
};

const describeShape = (response) => {
    if (response === null || response === undefined) return "empty response";
    if (Array.isArray(response)) return "empty array";
    if (typeof response === "object") return `keys: ${Object.keys(response).join(", ")}`;
    return typeof response;
};

const RpcSlotSelectionScreen = ({ route, navigation }) => {
    const {
        enrollmentId,
        userInfo,
        bookingType = "RPC",
        courseId,
        course,
        couponCode: paramCouponCode,
        originalAmount: paramOriginalAmount,
        rpto,
        alreadyPaid: paramAlreadyPaid = false,
    } = route.params;

    const appliedCoupon = course?.appliedCoupon || null;
    const isCourse = bookingType === "COURSE";
    // Two courses for one price. The second one's batch is chosen here too.
    const combo = !paramAlreadyPaid && course?.combo ? course.combo : null;
    const comboPrice = Number(course?.originalPrice ?? course?.price ?? 0);
    const comboFirst = combo?.courses.find((c) => (isCourse ? c.id === courseId : c.rpc));
    const comboSecond = combo?.courses.find((c) => c.id !== comboFirst?.id);

    const [slots, setSlots] = useState([]);
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState("");
    const [heldSlotId, setHeldSlotId] = useState(null);
    const [holdMinutes, setHoldMinutes] = useState(DEFAULT_HOLD_MINUTES);
    const [alreadyPaid, setAlreadyPaid] = useState(paramAlreadyPaid);
    const [payOption, setPayOption] = useState("FULL");

    // A second course on the same payment
    const [addOns, setAddOns] = useState([]);
    const [addOnCourse, setAddOnCourse] = useState(null);
    const [addOnSlot, setAddOnSlot] = useState(null);
    const [comboFull, setComboFull] = useState(false);
    const [showAllSlots, setShowAllSlots] = useState(false);

    // The coupon is for the whole booking (both courses). A course brings its coupon from the checkout page.
    const [couponInput, setCouponInput] = useState(appliedCoupon?.code || paramCouponCode || "");
    const [coupon, setCoupon] = useState(appliedCoupon);
    const [couponBusy, setCouponBusy] = useState(false);
    const [couponError, setCouponError] = useState("");

    const normalPrice = !isCourse ? Number(rpto?.fee ?? 0)
        : Number(comboFirst?.price ?? paramOriginalAmount ?? course?.originalPrice ?? course?.price ?? 0);
    // Same split as the server: a combo price is shared by the normal prices
    const addOnPrice = !combo ? Number(addOnCourse?.price ?? 0)
        : Math.round((comboPrice * Number(comboSecond.price)) / (Number(comboSecond.price) + normalPrice));
    const basePrice = combo ? comboPrice - addOnPrice : normalPrice;
    const total = basePrice + addOnPrice;
    const discount = Math.min(total, Number(coupon?.discountAmount ?? 0));
    const payable = total - discount;
    // Same split as the server: each course carries its share of the coupon
    const addOnPart = addOnCourse ? addOnPrice - Math.min(addOnPrice, Math.round((discount * addOnPrice) / total)) : 0;
    const basePart = payable - addOnPart;
    // Same sums as the server. A combo has one initial amount; otherwise each course has its own, or is paid in full
    const comboInitial = combo ? course?.initialAmount : null;
    const baseInitial = isCourse ? (combo ? null : course?.initialAmount)
        : (combo ? null : course?.initialAmount) ?? rpto?.initialAmount; // an RPC course can have its own
    const addOnInitial = combo ? null : addOnCourse?.initialAmount;
    const firstPayment = comboInitial != null
        ? Math.min(Number(comboInitial), payable)
        : Math.min(Number(baseInitial ?? basePart), basePart) + Math.min(Number(addOnInitial ?? addOnPart), addOnPart);
    const canPayInitial = firstPayment < payable;
    const payNow = canPayInitial && payOption === "INITIAL" ? firstPayment : payable;

    useEffect(() => {
        // Code the user claimed from the welcome popup: fill it in, they still tap Apply
        if (isCourse || paramAlreadyPaid) return;
        AsyncStorage.getItem(CLAIMED_COUPON_KEY)
            .then((code) => { if (code) setCouponInput((v) => v || code); })
            .catch(() => { });
    }, [isCourse, paramAlreadyPaid]);

    const loadAddOns = async () => {
        if (paramAlreadyPaid) return;
        try {
            const list = await getAddOnCourses(isCourse ? courseId : null);
            if (!combo) {
                setAddOns(list);
                return;
            }
            const second = list.find((c) => c.id === comboSecond.id);
            setAddOns(second ? [second] : []);
            setAddOnCourse(second || comboSecond);
            setAddOnSlot(second?.slots.length === 1 ? second.slots[0] : null);
            setComboFull(!second);
        } catch {
            setAddOns([]); // the booking works without it, but not a combo
            if (combo) setComboFull(true);
        }
    };

    const checkCode = async (code, extra) => {
        setCouponBusy(true);
        setCouponError("");
        try {
            setCoupon(await checkCoupon(code, isCourse ? COUPON_TARGET.COURSE : COUPON_TARGET.RPC,
                combo ? comboPrice : normalPrice + Number(extra?.price ?? 0), !!extra || !!combo));
        } catch (err) {
            setCoupon(null);
            setCouponError(errorText(err, "Invalid or expired coupon code"));
        } finally {
            setCouponBusy(false);
        }
    };

    const applyCoupon = () => {
        const code = couponInput.trim();
        if (code) checkCode(code, addOnCourse);
        else setCouponError("Please enter a coupon code");
    };

    const removeCoupon = () => {
        setCoupon(null);
        setCouponInput("");
        setCouponError("");
    };

    const changeAddOn = (next) => {
        setAddOnCourse(next);
        setAddOnSlot(next?.slots?.length === 1 ? next.slots[0] : null);
        // The price changed, so the discount does too
        if (coupon) checkCode(coupon.code, next);
    };

    const [paymentVisible, setPaymentVisible] = useState(false);
    const [paymentOrder, setPaymentOrder] = useState(null);

    const loadSlots = async () => {
        try {
            setLoading(true);
            setError("");
            if (bookingType === "COURSE" && !courseId) {
                throw new Error("Course ID is missing. Please go back and try again.");
            }
            const response = bookingType === "COURSE" ? await getCourseSlots(courseId) : await getRpcSlots(rpto?.id);
            const slotData = extractSlots(response);
            setSlots(slotData);

            if (slotData.length === 0) {
                setError(`No batches available right now. (${describeShape(response)})`);
            }
        } catch (err) {
            setSlots([]);
            setError(
                errorText(err, "Unable to load available batches")
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadSlots();
        loadAddOns();
    }, [bookingType, courseId, rpto?.id]);

    const goToMyCourses = () => {
        navigation.navigate("MyCourses");
    };

    const handleConfirm = async () => {
        const slotId = getSlotId(selectedSlot);
        if (!slotId) {
            Alert.alert(
                "Select Batch",
                "Please select a batch first."
            );
            return;
        }
        try {
            setProcessing(true);

            const reserve = bookingType === "COURSE"
                ? await selectCourseSlot(enrollmentId, slotId)
                : await selectRpcSlot(enrollmentId, slotId);

            if (!reserve?.success) {
                Alert.alert("Batch Unavailable", reserve?.message || "This batch is no longer available.");
                setSelectedSlot(null);
                await loadSlots();
                return;
            }

            const info = reserve?.data || {};
            setHeldSlotId(slotId);
            if (info.holdMinutes) {
                setHoldMinutes(info.holdMinutes);
            }

            if (info.paymentRequired === false) {
                Alert.alert(
                    "Booking Confirmed",
                    "Your batch has been successfully selected.",
                    [{
                        text: "OK",
                        onPress: trackAction("course_slot_booking_success_dismiss", goToMyCourses),
                    }]
                );
                return;
            }

            const paymentResponse =
                isCourse
                    ? await createCoursePaymentOrder(enrollmentId, { option: canPayInitial ? payOption : "FULL", couponCode: coupon?.code, addOnSlotId: addOnSlot?.id, comboId: combo ? course.id : null })
                    : await createRpcPaymentOrder(enrollmentId, canPayInitial ? payOption : "FULL", coupon?.code || null, addOnSlot?.id, combo ? course.id : null, combo ? null : course?.id);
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
                errorText(err, "Unable to reserve this batch.")
            );

            if (status === 400 || status === 404 || status === 409) {
                setSelectedSlot(null);
                setHeldSlotId(null);
                setAddOnSlot(null);
                await Promise.all([loadSlots(), loadAddOns()]);
            }
        } finally {
            setProcessing(false);
        }
    };

    const handlePaymentSuccess = async (paymentData) => {
        try {
            setPaymentVisible(false);
            setProcessing(true);

            const verifyResponse =
                bookingType === "COURSE"
                    ? await verifyCoursePayment({
                        enrollmentId,
                        couponCode: coupon?.code || null,
                        razorpayOrderId: paymentData.razorpay_order_id,
                        razorpayPaymentId: paymentData.razorpay_payment_id,
                        razorpaySignature: paymentData.razorpay_signature,
                    })
                    : await verifyRpcPayment({
                        enrollmentId,
                        razorpayOrderId: paymentData.razorpay_order_id,
                        razorpayPaymentId: paymentData.razorpay_payment_id,
                        razorpaySignature: paymentData.razorpay_signature,
                    });

            if (!verifyResponse?.success) {
                throw new Error(verifyResponse?.message || "Payment verification failed.");
            }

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

            const result = verifyResponse?.data;
            Alert.alert(
                "Booking Confirmed",
                [
                    addOnCourse && result?.addOnSlotConfirmed !== false
                        ? "Payment successful and both your batches are confirmed."
                        : "Payment successful and your batch is confirmed.",
                    result?.addOnSlotConfirmed === false
                        && `Your seat for ${addOnCourse?.courseName || "the added course"} expired. Open it in My Courses and choose a batch again.`,
                    Number(result?.balance) > 0 && `You can pay the balance of ${rupees(result.balance)} in My Courses.`,
                ].filter(Boolean).join(" "),
                [{
                    text: "OK",
                    onPress: trackAction("course_slot_payment_success_dismiss", goToMyCourses),
                }]
            );
        } catch (err) {
            Alert.alert(
                "Payment Verification Failed",
                paidErrorText(err, paymentData?.razorpay_payment_id)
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
        const slotId = getSlotId(item);
        const isSelected = getSlotId(selectedSlot) === slotId;
        const availableSeats = item.availableSeats ?? ((item.maxStudents ?? 0) - (item.bookedStudents ?? 0));
        const isFull = availableSeats <= 0 || item.status === "FULL";
        const isHeldByMe = heldSlotId === slotId;
        const disabled = isFull && !isHeldByMe;
        return (
            <TouchableOpacity
                activeOpacity={0.8}
                disabled={disabled || processing}
                onPress={() => {
                    setSelectedSlot(item);
                }}
                style={[
                    styles.slotCard,
                    isSelected && styles.selectedCard,
                    disabled && styles.fullCard,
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
                            {formatBatchDateWithDay(item.batchDate || item.startDate || item.date)}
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

    const payChoice = (key, title, detail) => {
        const on = payOption === key;
        return (
            <TouchableOpacity
                key={key}
                activeOpacity={0.8}
                disabled={processing}
                onPress={() => setPayOption(key)}
                style={[styles.payCard, on && styles.payCardOn]}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
            >
                <View style={[styles.radio, on && styles.radioOn]}>{on && <View style={styles.radioDot} />}</View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.payTitle}>{title}</Text>
                    <Text style={styles.payDetail}>{detail}</Text>
                </View>
            </TouchableOpacity>
        );
    };

    const mainName = combo ? comboFirst.courseName : isCourse ? (course?.courseName || course?.name || "Course") : "RPC training";

    const listHeader = (
        <View>
            {!!rpto && (
                <View style={styles.rptoCard}>
                    <Text style={styles.rptoLabel}>YOUR RPTO</Text>
                    <Text style={styles.rptoName}>{rpto.name}</Text>
                    {!!rptoAddress(rpto) && <Text style={styles.payDetail}>{rptoAddress(rpto)}</Text>}
                    <View style={styles.rptoLinks}>
                        {!!rptoAddress(rpto) && <Text style={styles.rptoLink} onPress={() => openRptoMap(rpto)}>View on map</Text>}
                        {!alreadyPaid && <Text style={styles.rptoLink} onPress={() => navigation.goBack()}>Change RPTO</Text>}
                    </View>
                </View>
            )}
            <Text style={styles.sectionTitle}>{combo ? `Batches for ${mainName}` : "Available batches"}</Text>
        </View>
    );

    const priceRow = (label, value, style) => (
        <View style={styles.priceLine}>
            <Text style={[styles.priceLabel, style]}>{label}</Text>
            <Text style={[styles.priceValue, style]}>{value}</Text>
        </View>
    );

    const shownSlots = showAllSlots ? slots
        : slots.filter((s, i) => i < FIRST_SLOTS || getSlotId(s) === getSlotId(selectedSlot));

    const listFooter = (
        <View>
            {shownSlots.length < slots.length && (
                <TouchableOpacity onPress={() => setShowAllSlots(true)} style={styles.moreSlots} accessibilityRole="button">
                    <Text style={styles.rptoLink}>Show all {slots.length} batches</Text>
                </TouchableOpacity>
            )}
            {!alreadyPaid && (
                <>
                    <AddOnCourses
                        courses={addOns}
                        course={addOnCourse}
                        slot={addOnSlot}
                        onCourse={changeAddOn}
                        onSlot={setAddOnSlot}
                        disabled={processing || couponBusy}
                        combo={!!combo}
                    />
                    {comboFull && (
                        <Text style={styles.comboFull}>
                            {comboSecond?.courseName} has no open batch right now, so this combo can't be booked yet. Please try again later.
                        </Text>
                    )}

                    <Text style={styles.sectionTitle}>Coupon</Text>
                    <View style={styles.couponRow}>
                        <TextInput
                            style={[styles.couponInput, !!coupon && styles.couponInputLocked]}
                            placeholder="Enter coupon code"
                            placeholderTextColor="#9CA3AF"
                            autoCapitalize="characters"
                            autoCorrect={false}
                            value={couponInput}
                            onChangeText={(t) => { setCouponInput(t); setCouponError(""); }}
                            editable={!coupon && !couponBusy && !processing}
                            accessibilityLabel="Coupon code"
                        />
                        <TouchableOpacity
                            style={[styles.couponButton, (couponBusy || processing) && styles.couponButtonOff]}
                            onPress={coupon ? removeCoupon : applyCoupon}
                            disabled={couponBusy || processing}
                            accessibilityRole="button"
                        >
                            {couponBusy
                                ? <ActivityIndicator size="small" color="#FFFFFF" />
                                : <Text style={styles.couponButtonText}>{coupon ? "Remove" : "Apply"}</Text>}
                        </TouchableOpacity>
                    </View>
                    {!!couponError && <Text style={styles.couponError}>{couponError}</Text>}

                    <Text style={styles.sectionTitle}>Price</Text>
                    <View style={styles.priceCard}>
                        {combo ? priceRow(course.courseName, rupees(comboPrice)) : priceRow(mainName, rupees(basePrice))}
                        {!combo && !!addOnCourse && priceRow(addOnCourse.courseName, rupees(addOnPrice))}
                        {!!coupon && priceRow(`Coupon ${coupon.code}`, `- ${rupees(discount)}`, styles.priceOff)}
                        <View style={styles.priceEnd} />
                        {priceRow("Total", rupees(payable), styles.priceTotal)}
                    </View>

                    {canPayInitial && (
                        <>
                            <Text style={styles.sectionTitle}>Payment</Text>
                            {payChoice("FULL", `Pay full amount ${rupees(payable)}`, "Nothing more to pay later")}
                            {payChoice("INITIAL", `Pay ${rupees(firstPayment)} now`,
                                `Confirms your ${addOnCourse ? "seats in both courses" : "seat"}. Pay the balance ${rupees(payable - firstPayment)} later in My Courses.`)}
                        </>
                    )}
                </>
            )}
        </View>
    );

    const ready = !!selectedSlot && (!addOnCourse || !!addOnSlot) && !couponBusy;

    const buttonLabel = () => {
        if (!selectedSlot) return "Select a Batch";
        if (alreadyPaid) return "Confirm Batch";
        if (comboFull) return "Not available now";
        if (addOnCourse && !addOnSlot) return combo ? "Choose a batch for both courses" : "Choose a batch for the added course";
        if (heldSlotId && getSlotId(selectedSlot) === heldSlotId) return `Pay ${rupees(payNow)}`;
        return `Reserve & Pay ${rupees(payNow)}`;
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
            <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"}>
                <View style={styles.header}>
                    <Text style={styles.title}>
                        {bookingType === "COURSE"
                            ? "Select Your Course Batch"
                            : "Select Your RPC Batch"}
                    </Text>

                    {bookingType === "COURSE" && (
                        <View style={styles.courseSummary}>
                            <Text style={styles.courseName}>
                                {course?.courseName || course?.name || "Course"}
                            </Text>

                            <Text style={styles.coursePrice}>{rupees(combo ? comboPrice : basePrice)}</Text>
                        </View>
                    )}

                    <Text style={styles.subtitle}>
                        {alreadyPaid
                            ? "Payment completed. Select your batch."
                            : `Select a batch, then complete the payment. Your seat is held for ${holdMinutes} minutes while you pay.`}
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
                        style={{ flex: 1 }}
                        data={shownSlots}
                        keyExtractor={(item, index) => String(getSlotId(item) ?? index)}
                        renderItem={renderSlot}
                        ListHeaderComponent={listHeader}
                        ListFooterComponent={listFooter}
                        keyboardShouldPersistTaps="handled"
                        extraData={{ selectedSlot, heldSlotId, processing }}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.listContent}
                    />
                )}

                <View style={styles.bottomContainer}>
                    <TouchableOpacity
                        disabled={!ready || processing}
                        onPress={handleConfirm}
                        style={[
                            styles.confirmButton,
                            (!ready || processing) && styles.disabledButton,
                        ]}
                    >
                        {processing ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.confirmText}>
                                {buttonLabel()}
                            </Text>
                        )}
                    </TouchableOpacity>
                    {buttonLabel() !== "Confirm Batch" && <RefundPolicyNote style={styles.refundNote} />}
                </View>
            </KeyboardAvoidingView>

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
    couponRow: { flexDirection: "row", gap: 8, marginBottom: 6 },
    couponInput: {
        flex: 1, borderWidth: 1, borderColor: "#D1D5DB", borderRadius: 10, paddingHorizontal: 12,
        paddingVertical: 10, fontSize: 14, color: "#111827", backgroundColor: "#FFFFFF", letterSpacing: 1,
    },
    couponInputLocked: { backgroundColor: "#F3F4F6" },
    couponButton: { backgroundColor: PRIMARY_COLOR, borderRadius: 10, paddingHorizontal: 16, justifyContent: "center", minWidth: 84, alignItems: "center" },
    couponButtonOff: { opacity: 0.6 },
    couponButtonText: { color: "#FFFFFF", fontWeight: "700", fontSize: 14 },
    couponError: { color: "#DC2626", fontSize: 12, marginBottom: 8 },
    comboFull: { color: "#B91C1C", fontSize: 14, lineHeight: 20, marginTop: 16 },
    moreSlots: { alignItems: "center", paddingVertical: 8 },
    priceCard: { backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E5E7EB", borderRadius: 12, padding: 14 },
    priceLine: { flexDirection: "row", justifyContent: "space-between", gap: 16, paddingVertical: 4 },
    priceLabel: { flex: 1, fontSize: 14, color: "#4B5563" },
    priceValue: { fontSize: 14, fontWeight: "600", color: "#111827" },
    priceOff: { color: "#059669" },
    priceEnd: { height: 1, backgroundColor: "#E5E7EB", marginVertical: 6 },
    priceTotal: { fontSize: 16, fontWeight: "800", color: "#111827" },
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

    courseSummary: {
        backgroundColor: "#FFFFFF",
        padding: 16,
        marginTop: 12,
        marginBottom: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },

    courseName: {
        fontSize: 18,
        fontWeight: "700",
        color: "#111827",
        marginBottom: 6,
    },

    coursePrice: {
        fontSize: 22,
        fontWeight: "bold",
        color: "#4F46E5",
    },

    subtitle: {
        fontSize: 14,
        lineHeight: 21,
        color: "#6B7280",
    },

    listContent: {
        paddingHorizontal: 20,
        paddingTop: 8,
        paddingBottom: 24,
    },
    rptoCard: {
        backgroundColor: "#FFFBEB",
        borderWidth: 1,
        borderColor: "#FDE68A",
        borderRadius: 14,
        padding: 14,
    },
    rptoLabel: { fontSize: 11, fontWeight: "700", color: "#B45309", letterSpacing: 0.5 },
    rptoName: { fontSize: 17, fontWeight: "700", color: "#111827", marginTop: 2 },
    rptoLinks: { flexDirection: "row", gap: 20, marginTop: 8 },
    rptoLink: { color: "#2563EB", fontWeight: "600", fontSize: 13 },
    sectionTitle: { fontSize: 15, fontWeight: "700", color: "#111827", marginTop: 18, marginBottom: 10 },
    payCard: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        backgroundColor: "#FFFFFF",
        borderWidth: 1.5,
        borderColor: "#E5E7EB",
        borderRadius: 12,
        padding: 14,
        marginBottom: 10,
    },
    payCardOn: { borderColor: PRIMARY_COLOR, backgroundColor: "#EEF2FF" },
    payTitle: { fontSize: 15, fontWeight: "700", color: "#111827" },
    payDetail: { fontSize: 12, lineHeight: 17, color: "#6B7280", marginTop: 2 },
    radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: "#9CA3AF", alignItems: "center", justifyContent: "center" },
    radioOn: { borderColor: PRIMARY_COLOR },
    radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: PRIMARY_COLOR },
    refundNote: {
        marginTop: 8,
        alignSelf: "center",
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
        marginTop: "auto",
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 6,
        borderTopWidth: 1,
        borderTopColor: "#E5E7EB",
        backgroundColor: "#FFFFFF",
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
});