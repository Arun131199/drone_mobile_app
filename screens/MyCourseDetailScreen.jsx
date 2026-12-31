import React, { useState, useRef, useEffect } from "react";
import { ScrollView, View, Text, Image, StyleSheet, Animated, Dimensions, Share, StatusBar, ActivityIndicator, Alert, Linking } from "react-native";
import { TrackedTouchableOpacity as TouchableOpacity } from "../components/TrackedTouchable";
import { useSelector } from "react-redux";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import CourseBalanceCard from "../components/CourseBalanceCard";
import { getCourseById } from "../service/courseApi";
import { mapCourseToUI } from "../utils/courseMapper";
import { useTheme } from "../contexts/ThemeContext";
const { width } = Dimensions.get("window");

const statusColors = {
    ENROLLED: { bg: "#EEF2FF", text: "#eab308", label: "In Progress" },
    COMPLETED: { bg: "#ECFDF5", text: "#10B981", label: "Completed" },
    PENDING: { bg: "#FEF3C7", text: "#B45309", label: "Pending" },
    UNDER_REVIEW: { bg: "#FEF3C7", text: "#B45309", label: "Under Review" },
    PAYMENT_PENDING: { bg: "#FEF3C7", text: "#B45309", label: "Payment Pending" },
    PAYMENT_APPROVED: { bg: "#EFF6FF", text: "#2563EB", label: "Payment Approved" },
    REJECTED: { bg: "#FEE2E2", text: "#DC2626", label: "Rejected" },
    DROPPED: { bg: "#FEE2E2", text: "#DC2626", label: "Dropped" },
};

export default function MyCourseDetailScreen({ route, navigation }) {
    const { enrollment } = route.params;
    const currentUser = useSelector((state) => state.auth.user);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const { isDark, colors } = useTheme();
    const [courseDetails, setCourseDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const currentAddress = useSelector((state) => state.address.addressItem);
    const [paymentMethod, setPaymentMethod] = useState("RAZORPAY");
    const handleCompletePayment = () => {
        const enrollmentId =
            enrollment?.raw?.enrollmentId ??
            enrollment?.enrollmentId ??
            enrollment?.raw?.id ??
            enrollment?.id;
        const courseId = courseDetails?.id ?? enrollment?.raw?.courseDbId;

        if (!enrollmentId || !courseId) {
            Alert.alert("Batch Selection Unavailable", "Course or enrollment details are missing. Please try again.");
            return;
        }

        navigation.navigate("RpcSlotSelection", {
            bookingType: "COURSE",
            alreadyPaid: needsBatch,
            enrollmentId,
            courseId,
            course: courseDetails || {
                id: courseId,
                courseName: enrollment.courseName,
                price: enrollment?.raw?.coursePrice ?? 0,
            },
            userInfo: {
                name: currentUser?.name || enrollment?.student?.name || "",
                email: currentUser?.email || enrollment?.raw?.email || "",
                mobile: currentUser?.mobile || enrollment?.raw?.mobile || "",
            },
        });
    };


    const handleShare = async () => {
        try {
            await Share.share({
                message: `I'm learning ${enrollment.courseName} at Vayuratha! ${enrollment.progress}% complete.`,
                title: enrollment.courseName,
            });
        } catch (error) {
            throw new Error(error)
        }
    };

    const handleDownloadCertificate = () => {
        if (enrollment.certificateUrl) {
            Linking.openURL(enrollment.certificateUrl).catch(() => {
                Alert.alert("Error", "Could not open certificate link.");
            });
        }
    };

    const statusStyle = statusColors[enrollment.status] || statusColors.PENDING;
    const isPaymentPending = enrollment?.status
        ? enrollment.status === "PAYMENT_PENDING"
        : enrollment?.raw?.paymentStatus === "PENDING";

    // Paid, but the held seat had expired (or no batch was picked yet)
    const needsBatch = enrollment?.raw?.paymentStatus === "SUCCESS" && !enrollment?.raw?.batchSlotId
        && ["PAYMENT_APPROVED", "PAYMENT_PENDING"].includes(enrollment?.status);

    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
        }).start();
    }, []);

    useEffect(() => {
        const loadCourseDetails = async () => {
            setLoading(true);
            try {
                const courseDbId = enrollment?.raw?.courseDbId;
                if (courseDbId) {
                    const response = await getCourseById(courseDbId, currentUser?.id);
                    if (response) {
                        setCourseDetails(mapCourseToUI(response));
                    }
                }
            } catch (error) {
                throw new Error(error)
            } finally {
                setLoading(false);
            }
        };

        loadCourseDetails();
    }, [enrollment]);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={colors.background} />

            <View style={[styles.header, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={[styles.backButton, { backgroundColor: colors.card }]}
                    activeOpacity={0.7}
                >
                    <Ionicons name="chevron-back" size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>
                    {enrollment.courseName}
                </Text>
                <TouchableOpacity
                    onPress={handleShare}
                    style={[styles.backButton, { backgroundColor: colors.card }]}
                    activeOpacity={0.7}
                >
                    <Ionicons name="share-outline" size={22} color={colors.text} />
                </TouchableOpacity>
            </View>

            <Animated.ScrollView
                showsVerticalScrollIndicator={false}
                style={{ opacity: fadeAnim }}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Banner */}
                <View style={styles.bannerContainer}>
                    <Image
                        source={enrollment.cardImg ? { uri: enrollment.cardImg } : undefined}
                        style={styles.banner}
                        resizeMode="cover"
                    />
                    <LinearGradient
                        colors={['transparent', 'rgba(0,0,0,0.7)']}
                        style={styles.bannerOverlay}
                    />
                    <View style={[styles.statusBadge, { backgroundColor: statusStyle.text }]}>
                        <Text style={styles.statusBadgeText}>{statusStyle.label}</Text>
                    </View>
                    <View style={styles.bannerInfo}>
                        <Text style={styles.bannerTitle} numberOfLines={2}>{enrollment.courseName}</Text>
                        <Text style={styles.bannerId}>{enrollment.enrollmentId}</Text>
                    </View>
                </View>

                <View style={styles.content}>
                    {
                        isPaymentPending || needsBatch ? (
                            <View style={styles.comPaymentContainer}>
                                <Text style={{ color: colors.text }}>{needsBatch ? "Your payment is done. Choose your batch to confirm your seat." : "Payment is pending. Select a batch to continue to payment and access the course."}</Text>
                                <TouchableOpacity
                                    style={styles.paymentButton}
                                    onPress={handleCompletePayment}
                                >
                                    <Text style={styles.paymentButtonText}>
                                        {needsBatch ? "Choose Batch" : `Select Batch & Pay${courseDetails?.price ? ` · ₹${courseDetails.price}` : ""}`}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <View style={[styles.progressCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                                <View style={styles.progressHeader}>
                                    <Text style={[styles.progressTitle, { color: colors.text }]}>Your Progress</Text>
                                    <Text style={styles.progressPercent}>{enrollment.progress}%</Text>
                                </View>
                                <View style={[styles.progressBarBg, { backgroundColor: colors.border }]}>
                                    <View style={[styles.progressBarFill, { width: `${enrollment.progress}%` }]} />
                                </View>
                                {enrollment.progress === 100 ? (
                                    <Text style={[styles.progressNote, { color: colors.textSecondary }]}>🎉 You've completed this course!</Text>
                                ) : (
                                    <Text style={[styles.progressNote, { color: colors.textSecondary }]}>Keep going, you're doing great!</Text>
                                )}
                            </View>

                        )
                    }
                    <CourseBalanceCard enrollment={enrollment.raw} user={currentUser} colors={colors} />

                    {/* Progress Section */}

                    {/* Certificate Section */}
                    {enrollment.certificateUrl ? (
                        <TouchableOpacity style={styles.certificateCard} onPress={handleDownloadCertificate} activeOpacity={0.8}>
                            <LinearGradient
                                colors={['#eab308', '#eab308']}
                                style={styles.certificateGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                            >
                                <Ionicons name="ribbon" size={32} color="#FFFFFF" />
                                <View style={{ flex: 1, marginLeft: 14 }}>
                                    <Text style={styles.certificateTitle}>Certificate Earned!</Text>
                                    <Text style={styles.certificateSubtitle}>Tap to download your certificate</Text>
                                </View>
                                <Ionicons name="download-outline" size={24} color="#FFFFFF" />
                            </LinearGradient>
                        </TouchableOpacity>
                    ) : (
                        <View style={[styles.certificatePending, { backgroundColor: colors.card }]}>
                            <Ionicons name="ribbon-outline" size={24} color={colors.textSecondary} />
                            <Text style={[styles.certificatePendingText, { color: colors.textSecondary }]}>
                                Complete the course to earn your certificate
                            </Text>
                        </View>
                    )}

                    {/* Enrollment Info */}
                    <View style={styles.section}>
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>Enrollment Details</Text>
                        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                            <View style={styles.infoRow}>
                                <Ionicons name="calendar-outline" size={18} color={colors.textSecondary} />
                                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Enrolled On</Text>
                                <Text style={[styles.infoValue, { color: colors.text }]}>
                                    {enrollment.enrolledAt ? new Date(enrollment.enrolledAt).toLocaleDateString("en-IN") : "-"}
                                </Text>
                            </View>
                            {enrollment.raw?.completedAt && (
                                <View style={styles.infoRow}>
                                    <Ionicons name="checkmark-done-outline" size={18} color={colors.textSecondary} />
                                    <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Completed On</Text>
                                    <Text style={[styles.infoValue, { color: colors.text }]}>
                                        {new Date(enrollment.raw.completedAt).toLocaleDateString("en-IN")}
                                    </Text>
                                </View>
                            )}
                            <View style={styles.infoRow}>
                                <Ionicons name="person-outline" size={18} color={colors.textSecondary} />
                                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Student</Text>
                                <Text style={[styles.infoValue, { color: colors.text }]}>{enrollment.student?.name}</Text>
                            </View>
                        </View>
                    </View>

                    {/* Course Info (fetched) */}
                    {loading ? (
                        <ActivityIndicator size="small" color="#eab308" style={{ marginVertical: 20 }} />
                    ) : courseDetails ? (
                        <>
                            <View style={styles.section}>
                                <Text style={[styles.sectionTitle, { color: colors.text }]}>📖 About This Course</Text>
                                <Text style={[styles.description, { backgroundColor: colors.card, borderColor: colors.border, color: colors.textSecondary }]}>{courseDetails.description}</Text>
                            </View>

                            {courseDetails.highlights?.length > 0 && (
                                <View style={styles.section}>
                                    <Text style={[styles.sectionTitle, { color: colors.text }]}>✨ Course Highlights</Text>
                                    {courseDetails.highlights.map((h, i) => (
                                        <View key={i} style={[styles.learnItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
                                            <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                                            <Text style={[styles.learnText, { color: colors.text }]}>{h}</Text>
                                        </View>
                                    ))}
                                </View>
                            )}
                        </>
                    ) : null}

                    <View style={{ height: 40 }} />
                </View>
            </Animated.ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F8FAFC" },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 14,
        backgroundColor: "#fff",
        borderBottomWidth: 1,
        borderBottomColor: "#F0F0F5",
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "#F3F4F6",
        justifyContent: "center",
        alignItems: "center",
    },
    headerTitle: {
        flex: 1,
        fontSize: 16,
        fontWeight: "700",
        color: "#1F2937",
        marginHorizontal: 12,
        textAlign: "center",
    },
    scrollContent: { paddingBottom: 20 },
    bannerContainer: { position: "relative", height: 220 },
    banner: { width: "100%", height: "100%", backgroundColor: "#E5E7EB" },
    bannerOverlay: { position: "absolute", bottom: 0, left: 0, right: 0, height: "70%" },
    statusBadge: {
        position: "absolute",
        top: 16,
        right: 16,
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 20,
    },
    statusBadgeText: { color: "#fff", fontSize: 12, fontWeight: "700" },
    bannerInfo: { position: "absolute", bottom: 16, left: 20, right: 20 },
    bannerTitle: { fontSize: 22, fontWeight: "800", color: "#fff" },
    bannerId: { fontSize: 13, color: "rgba(255,255,255,0.8)", marginTop: 4 },
    content: { paddingHorizontal: 18, paddingTop: 18 },
    progressCard: {
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 18,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },
    progressHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
    progressTitle: { fontSize: 16, fontWeight: "700", color: "#1F2937" },
    progressPercent: { fontSize: 18, fontWeight: "800", color: "#eab308" },
    progressBarBg: { height: 10, backgroundColor: "#E5E7EB", borderRadius: 5, overflow: "hidden" },
    progressBarFill: { height: "100%", backgroundColor: "#eab308", borderRadius: 5 },
    progressNote: { fontSize: 13, color: "#6B7280", marginTop: 10 },
    certificateCard: { borderRadius: 16, overflow: "hidden", marginBottom: 16 },
    certificateGradient: { flexDirection: "row", alignItems: "center", padding: 18 },
    certificateTitle: { fontSize: 16, fontWeight: "700", color: "#fff" },
    certificateSubtitle: { fontSize: 12, color: "rgba(255,255,255,0.85)", marginTop: 2 },
    certificatePending: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        backgroundColor: "#F3F4F6",
        borderRadius: 12,
        padding: 14,
        marginBottom: 16,
    },
    certificatePendingText: { fontSize: 13, color: "#6B7280", flex: 1 },
    section: { marginBottom: 16 },
    sectionTitle: { fontSize: 17, fontWeight: "700", color: "#1F2937", marginBottom: 10 },
    infoCard: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 14,
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },
    infoRow: { flexDirection: "row", alignItems: "center", paddingVertical: 8, gap: 10 },
    infoLabel: { fontSize: 13, color: "#6B7280", flex: 1 },
    infoValue: { fontSize: 13, fontWeight: "600", color: "#1F2937" },
    description: {
        fontSize: 14,
        color: "#4B5563",
        lineHeight: 22,
        backgroundColor: "#fff",
        padding: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },
    learnItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        backgroundColor: "#fff",
        padding: 12,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#E5E7EB",
        marginBottom: 8,
    },
    learnText: { flex: 1, fontSize: 14, color: "#374151" },
    paymentButton: { backgroundColor: "#eab308", padding: 12, borderRadius: 8, alignItems: "center" },
    paymentButtonText: { color: "#fff", fontWeight: "700" },
    comPaymentContainer: { backgroundColor: "#F3F4F6", borderRadius: 12, padding: 14, marginBottom: 16, gap: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
});
