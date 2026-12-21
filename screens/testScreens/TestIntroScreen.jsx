import { useCallback, useRef, useState } from "react";
import {
    ActivityIndicator, Alert, ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
import { TrackedTouchableOpacity as TouchableOpacity } from "../../components/TrackedTouchable";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { useTheme } from "../../contexts/ThemeContext";
import RazorpayCheckout from "../../components/RazorpayCheckout";
import RefundPolicyNote from "../../components/RefundPolicyNote";
import TrackedTouchable, { trackAction } from "../../components/TrackedTouchable";
import {
    confirmTestPayment,
    formatPrice,
    getDefaultTest,
    getErrorMessage,
    initiateTestPayment,
    startTestAttempt,
} from "../../service/mobileTestApi";

const RULES = [
    "You can attempt the test only once per payment.",
    "The timer starts as soon as you start and cannot be paused.",
    "Answers are submitted automatically when time is up.",
    "A higher score earns a bigger discount coupon for courses and products.",
];

export default function TestIntroScreen({ navigation }) {
    const { isDark, colors } = useTheme();
    const userInfo = useSelector((state) => state.auth.user);
    const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);

    const [test, setTest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [noLiveTest, setNoLiveTest] = useState(false);
    const [busy, setBusy] = useState(false);
    const [paymentOrder, setPaymentOrder] = useState(null);
    const [paymentVisible, setPaymentVisible] = useState(false);

    const paymentIdRef = useRef(null);
    const lastPaymentRef = useRef(null);

    useFocusEffect(
        useCallback(() => {
            if (!isLoggedIn) {
                setLoading(false);
                return undefined;
            }

            let active = true;
            const loadTest = async () => {
                setLoading(true);
                try {
                    const data = await getDefaultTest();
                    if (active) {
                        setTest(data);
                        setNoLiveTest(false);
                    }
                } catch (error) {
                    if (!active) return;
                    setTest(null);
                    if (error?.response?.status === 404) {
                        setNoLiveTest(true);
                    } else {
                        console.error(error);
                        Alert.alert("Error", getErrorMessage(error, "Unable to load the test."));
                    }
                } finally {
                    if (active) setLoading(false);
                }
            };
            loadTest();

            return () => {
                active = false;
            };
        }, [isLoggedIn])
    );

    const goToExam = (attempt) => {
        navigation.replace("TestExam", { attempt, test });
    };

    const requestPayment = async () => {
        try {
            const order = await initiateTestPayment(test.id);
            paymentIdRef.current = order.paymentId;
            setPaymentOrder({
                keyId: order.gatewayData?.keyId,
                amount: order.gatewayData?.amount,
                orderId: order.gatewayData?.razorpayOrderId,
                currency: order.gatewayData?.currency || "INR",
                description: test.title,
            });
            setPaymentVisible(true);
        } catch (error) {
            console.error(error);
            Alert.alert("Payment", getErrorMessage(error, "Unable to start the payment."));
        }
    };

    const handleStart = async () => {
        if (!isLoggedIn) {
            navigation.navigate("Login", { returnTo: "TestIntro" });
            return;
        }
        if (!test || busy) return;

        setBusy(true);
        try {
            const attempt = await startTestAttempt(test.id);
            goToExam(attempt);
        } catch (error) {
            if (error?.response?.status === 402) {
                await requestPayment();
            } else {
                console.error(error);
                Alert.alert("Unable to start", getErrorMessage(error, "Unable to start the test."));
            }
        } finally {
            setBusy(false);
        }
    };

    const finishPayment = async () => {
        const paymentData = lastPaymentRef.current;
        if (!paymentData || !test) return;

        setBusy(true);
        try {
            await confirmTestPayment(paymentIdRef.current, paymentData);
        } catch (error) {
            console.error(error);
            setBusy(false);
            Alert.alert(
                "Verifying payment",
                `${getErrorMessage(error, "We could not verify your payment yet.")} If money was deducted, tap Retry.`,
                [
                    {
                        text: "Later",
                        style: "cancel",
                        onPress: trackAction("test_payment_verification_later"),
                    },
                    {
                        text: "Retry",
                        onPress: trackAction("test_payment_verification_retry", finishPayment),
                    },
                ]
            );
            return;
        }

        try {
            const attempt = await startTestAttempt(test.id);
            goToExam(attempt);
        } catch (error) {
            console.error(error);
            Alert.alert(
                "Payment successful",
                "Your payment is confirmed. Tap Start Test to begin."
            );
        } finally {
            setBusy(false);
        }
    };

    const handlePaymentSuccess = async (paymentData) => {
        setPaymentVisible(false);
        lastPaymentRef.current = paymentData;
        await finishPayment();
    };

    const handlePaymentFailure = () => {
        setPaymentVisible(false);
        Alert.alert("Payment failed", "Your payment could not be completed. Please try again.");
    };

    const handlePaymentCancel = () => {
        setPaymentVisible(false);
    };

    const renderBody = () => {
        if (!isLoggedIn) {
            return (
                <View style={styles.centerState}>
                    <Ionicons name="lock-closed-outline" size={56} color="#eab308" />
                    <Text style={[styles.stateTitle, { color: colors.text }]}>Login required</Text>
                    <Text style={[styles.stateText, { color: colors.textSecondary }]}>
                        Please login to take the test and earn discount coupons.
                    </Text>
                    <TouchableOpacity
                        style={styles.primaryButton}
                        onPress={() => navigation.navigate("Login", { returnTo: "TestIntro" })}
                    >
                        <Text style={styles.primaryButtonText}>Login</Text>
                    </TouchableOpacity>
                </View>
            );
        }

        if (loading) {
            return (
                <View style={styles.centerState}>
                    <ActivityIndicator size="large" color="#eab308" />
                </View>
            );
        }

        if (noLiveTest || !test) {
            return (
                <View style={styles.centerState}>
                    <Ionicons name="time-outline" size={56} color="#eab308" />
                    <Text style={[styles.stateTitle, { color: colors.text }]}>No live test right now</Text>
                    <Text style={[styles.stateText, { color: colors.textSecondary }]}>
                        A new test will be available soon. Please check back later.
                    </Text>
                </View>
            );
        }

        return (
            <>
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    <View style={[styles.heroCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <View style={styles.heroIcon}>
                            <Ionicons name="ribbon" size={34} color="#FFFFFF" />
                        </View>
                        <Text style={[styles.testTitle, { color: colors.text }]}>{test.title}</Text>
                        <View style={styles.categoryChip}>
                            <Text style={styles.categoryText}>{test.category}</Text>
                        </View>
                    </View>

                    <View style={styles.statsRow}>
                        <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
                            <Ionicons name="help-circle-outline" size={22} color="#eab308" />
                            <Text style={[styles.statValue, { color: colors.text }]}>{test.questionCount}</Text>
                            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Questions</Text>
                        </View>
                        <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
                            <Ionicons name="timer-outline" size={22} color="#eab308" />
                            <Text style={[styles.statValue, { color: colors.text }]}>{test.durationMinutes}</Text>
                            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Minutes</Text>
                        </View>
                        <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
                            <Ionicons name="pricetag-outline" size={22} color="#eab308" />
                            <Text style={[styles.statValue, { color: colors.text }]}>{formatPrice(test.price)}</Text>
                            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Fee</Text>
                        </View>
                    </View>

                    <View style={[styles.rulesCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <Text style={[styles.rulesTitle, { color: colors.text }]}>Before you start</Text>
                        {RULES.map((rule) => (
                            <View key={rule} style={styles.ruleRow}>
                                <Ionicons name="checkmark-circle" size={18} color="#10B981" />
                                <Text style={[styles.ruleText, { color: colors.textSecondary }]}>{rule}</Text>
                            </View>
                        ))}
                    </View>
                </ScrollView>

                <View style={[styles.bottomBar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
                    <Text style={[styles.bottomHint, { color: colors.textSecondary }]}>
                        Already paid? Just tap Start to continue.
                    </Text>
                    <TrackedTouchable
                        trackName="test_start_tap"
                        style={[styles.primaryButton, busy && styles.buttonDisabled]}
                        activeOpacity={0.85}
                        onPress={handleStart}
                        disabled={busy}
                    >
                        {busy ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={styles.primaryButtonText}>Start Test · {formatPrice(test.price)}</Text>
                        )}
                    </TrackedTouchable>
                    <RefundPolicyNote color={colors.textSecondary} style={{ marginTop: 8 }} />
                </View>
            </>
        );
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={colors.background} />

            <View style={[styles.header, { borderBottomColor: colors.border }]}>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={[styles.backButton, { backgroundColor: colors.card }]}
                >
                    <Ionicons name="chevron-back" size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>Test</Text>
                <View style={styles.headerSpacer} />
            </View>

            {renderBody()}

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
                onCancel={trackAction("test_payment_cancel", handlePaymentCancel)}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: "center",
        justifyContent: "center",
    },
    headerTitle: { fontSize: 18, fontWeight: "700" },
    headerSpacer: { width: 40 },
    scrollContent: { padding: 16, paddingBottom: 24 },
    centerState: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 32,
        gap: 10,
    },
    stateTitle: { fontSize: 20, fontWeight: "700", marginTop: 6 },
    stateText: { fontSize: 14, textAlign: "center", lineHeight: 20 },
    heroCard: {
        alignItems: "center",
        padding: 22,
        borderRadius: 20,
        borderWidth: 1,
    },
    heroIcon: {
        width: 68,
        height: 68,
        borderRadius: 34,
        backgroundColor: "#eab308",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 12,
    },
    testTitle: { fontSize: 22, fontWeight: "800", textAlign: "center" },
    categoryChip: {
        marginTop: 10,
        paddingHorizontal: 14,
        paddingVertical: 5,
        borderRadius: 14,
        backgroundColor: "rgba(234,179,8,0.15)",
    },
    categoryText: { color: "#B45309", fontSize: 12, fontWeight: "700" },
    statsRow: { flexDirection: "row", gap: 10, marginTop: 14 },
    statBox: {
        flex: 1,
        alignItems: "center",
        paddingVertical: 14,
        borderRadius: 14,
        borderWidth: 1,
        gap: 4,
    },
    statValue: { fontSize: 18, fontWeight: "800" },
    statLabel: { fontSize: 12 },
    rulesCard: {
        marginTop: 14,
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        gap: 10,
    },
    rulesTitle: { fontSize: 16, fontWeight: "700", marginBottom: 2 },
    ruleRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
    ruleText: { flex: 1, fontSize: 14, lineHeight: 20 },
    bottomBar: {
        padding: 16,
        borderTopWidth: 1,
        gap: 8,
    },
    bottomHint: { fontSize: 12, textAlign: "center" },
    primaryButton: {
        height: 52,
        borderRadius: 14,
        backgroundColor: "#eab308",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 28,
    },
    primaryButtonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "800" },
    buttonDisabled: { opacity: 0.6 },
});