import { useCallback, useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator, Linking, ScrollView, StyleSheet, Text, View } from "react-native";
import { TrackedTouchableOpacity as TouchableOpacity } from "../../components/TrackedTouchable";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { getServiceEnrollmentById } from "../../service/serviceEnrollmentApi";
import { useTheme } from "../../contexts/ThemeContext";

const BRAND_GOLD = "#eab308";
const BRAND_GOLD_SOFT = "#FEF9C3";

const calculateDistanceKm = (lat1, lon1, lat2, lon2) => {
    if (
        lat1 == null ||
        lon1 == null ||
        lat2 == null ||
        lon2 == null ||
        Number.isNaN(Number(lat1)) ||
        Number.isNaN(Number(lon1)) ||
        Number.isNaN(Number(lat2)) ||
        Number.isNaN(Number(lon2))
    ) {
        return null;
    }

    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(Number(lat2) - Number(lat1));
    const dLon = toRad(Number(lon2) - Number(lon1));
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(Number(lat1))) *
        Math.cos(toRad(Number(lat2))) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Number((R * c).toFixed(1));
};

const estimateEtaMinutes = (distanceKm, avgSpeedKmph = 25) => {
    if (distanceKm == null || Number.isNaN(distanceKm)) return null;
    if (distanceKm <= 0.2) return 1;
    return Math.max(2, Math.round((distanceKm / avgSpeedKmph) * 60));
};

export default function LiveTrackingScreen({ route, navigation }) {
    const { enrollmentId, booking: initialBooking } = route.params || {};
    const [booking, setBooking] = useState(initialBooking || null);
    const [loading, setLoading] = useState(!initialBooking);
    const { isDark, colors } = useTheme();

    const fetchBooking = useCallback(async () => {
        const targetId = enrollmentId || initialBooking?.id;
        if (!targetId) return;
        try {
            const latest = await getServiceEnrollmentById(targetId);
            if (latest) {
                setBooking((prev) => ({ ...(prev || {}), ...latest }));
            }
        } catch {
            // Keep current state on transient network error
        } finally {
            setLoading(false);
        }
    }, [enrollmentId, initialBooking?.id]);

    useEffect(() => {
        fetchBooking();
        const interval = setInterval(fetchBooking, 5000);
        return () => clearInterval(interval);
    }, [fetchBooking]);

    const isPilotAssigned = Boolean(booking?.assignedPilotId || booking?.assignedPilotName);
    const statusUpper = String(booking?.status || "PENDING").toUpperCase();

    const isEnRoute = statusUpper === "PAYMENT_APPROVED" || statusUpper === "EN_ROUTE";
    const isInProgress = statusUpper === "UNDER_REVIEW" || statusUpper === "IN_PROGRESS";
    const isCompleted = statusUpper === "COMPLETED";

    const distanceKm = useMemo(() => {
        if (!isEnRoute) return null;
        return calculateDistanceKm(
            booking?.pilotLat,
            booking?.pilotLng,
            booking?.siteLat,
            booking?.siteLng
        );
    }, [isEnRoute, booking?.pilotLat, booking?.pilotLng, booking?.siteLat, booking?.siteLng]);

    const etaMinutes = useMemo(() => estimateEtaMinutes(distanceKm), [distanceKm]);

    const pilotInitials = useMemo(() => {
        const name = (booking?.assignedPilotName || "P").trim();
        return name
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase() || "")
            .join("");
    }, [booking?.assignedPilotName]);

    const handleCallPilot = () => {
        if (booking?.assignedPilotPhone) {
            Linking.openURL(`tel:${booking.assignedPilotPhone}`);
        }
    };

    const headingColor = isDark ? colors.text : "#0F172A";
    const cardBg = isDark ? colors.card : "#FFFFFF";
    const borderCol = isDark ? colors.border : "#E2E8F0";

    const steps = [
        {
            key: "paid",
            title: "Paid",
            subtitle: "Payment confirmed",
            done: true,
            current: !isPilotAssigned && !isEnRoute && !isInProgress && !isCompleted,
        },
        {
            key: "assigned",
            title: "Assigned",
            subtitle: isPilotAssigned
                ? `${booking.assignedPilotName} picked your booking`
                : "Waiting for pilot to pick job",
            done: isPilotAssigned || isEnRoute || isInProgress || isCompleted,
            current: isPilotAssigned && !isEnRoute && !isInProgress && !isCompleted,
        },
        {
            key: "en_route",
            title: "En Route",
            subtitle: isEnRoute
                ? etaMinutes
                    ? `Pilot on the way • ~${etaMinutes} min away`
                    : "Pilot started route to your location"
                : "Pilot starts travel to site",
            done: isEnRoute || isInProgress || isCompleted,
            current: isEnRoute && !isInProgress && !isCompleted,
        },
        {
            key: "in_progress",
            title: "In Progress",
            subtitle: "Service started after OTP verification",
            done: isInProgress || isCompleted,
            current: isInProgress && !isCompleted,
        },
        {
            key: "completed",
            title: "Completed",
            subtitle: "Drone operation finished",
            done: isCompleted,
            current: isCompleted,
        },
    ];

    if (loading && !booking) {
        return (
            <SafeAreaView style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
                <ActivityIndicator size="large" color={BRAND_GOLD} />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.background : "#F8FAFC" }]}>
            <View style={[styles.header, { backgroundColor: cardBg, borderBottomColor: borderCol }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} hitSlop={10}>
                    <Ionicons name="chevron-back" size={22} color={headingColor} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: headingColor }]}>Live Tracking</Text>
                <View style={{ width: 36 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                <View style={styles.topMetaRow}>
                    <View
                        style={[
                            styles.statusPill,
                            { backgroundColor: isPilotAssigned ? "#DCFCE7" : BRAND_GOLD_SOFT },
                        ]}
                    >
                        <View
                            style={[
                                styles.statusDot,
                                { backgroundColor: isPilotAssigned ? "#16A34A" : "#CA8A04" },
                            ]}
                        />
                        <Text
                            style={[
                                styles.statusPillText,
                                { color: isPilotAssigned ? "#15803D" : "#854D0E" },
                            ]}
                        >
                            {isCompleted
                                ? "COMPLETED"
                                : isInProgress
                                    ? "IN PROGRESS"
                                    : isEnRoute
                                        ? "PILOT EN ROUTE"
                                        : isPilotAssigned
                                            ? "PILOT ASSIGNED"
                                            : "FINDING PILOT"}
                        </Text>
                    </View>

                    <Text style={styles.bookingCode}>
                        #{booking?.serviceEnrollmentId || booking?.id || "VR-NEW"}
                    </Text>
                </View>

                <Text style={[styles.confirmedTitle, { color: headingColor }]}>Booking confirmed</Text>
                <Text style={[styles.serviceSubtitle, { color: isDark ? colors.textSecondary : "#475569" }]}>
                    {booking?.serviceName || booking?.service || "Drone Service"}
                    {booking?.packageName ? ` • ${booking.packageName}` : ""}
                </Text>
                <Text style={[styles.slotSubtitle, { color: isDark ? colors.textSecondary : "#64748B" }]}>
                    {booking?.bookingDate || booking?.date} • {booking?.slotTime || booking?.time}
                </Text>

                {/* Assigned Pilot Card (Shown ONLY AFTER a pilot picks the job) */}
                <View style={styles.sectionBlock}>
                    <Text style={[styles.sectionHeading, { color: headingColor }]}>Assigned pilot</Text>

                    {!isPilotAssigned ? (
                        <View style={[styles.cardBox, { backgroundColor: cardBg, borderColor: borderCol }]}>
                            <View style={styles.waitingRow}>
                                <ActivityIndicator size="small" color={BRAND_GOLD} />
                                <View style={{ flex: 1 }}>
                                    <Text style={[styles.waitingTitle, { color: headingColor }]}>
                                        Waiting for a pilot to pick your job
                                    </Text>
                                    <Text style={styles.waitingDesc}>
                                        Pilot details will appear here immediately once a pilot picks the job.
                                    </Text>
                                </View>
                            </View>
                        </View>
                    ) : (
                        <View style={[styles.cardBox, styles.pilotRow, { backgroundColor: cardBg, borderColor: borderCol }]}>
                            <View style={[styles.avatarCircle, { backgroundColor: BRAND_GOLD_SOFT }]}>
                                <Text style={styles.avatarText}>{pilotInitials}</Text>
                            </View>

                            <View style={{ flex: 1 }}>
                                <Text style={[styles.pilotName, { color: headingColor }]}>
                                    {booking.assignedPilotName}
                                </Text>
                                <Text style={styles.pilotBadge}>★ RPC Verified Pilot</Text>
                            </View>

                            {Boolean(booking.assignedPilotPhone) && (
                                <TouchableOpacity onPress={handleCallPilot} style={styles.callBtn}>
                                    <Ionicons name="call" size={16} color="#854D0E" />
                                    <Text style={styles.callBtnText}>Call</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    )}
                </View>

                {/* Live Timing & Travel Time (Shown once pilot starts route) */}
                {isPilotAssigned && (
                    <View style={styles.sectionBlock}>
                        <View style={styles.sectionHeaderRow}>
                            <Text style={[styles.sectionHeading, { color: headingColor, marginBottom: 0 }]}>
                                Live timing
                            </Text>
                            <View style={styles.liveTag}>
                                <Text style={styles.liveTagText}>
                                    {isEnRoute ? "Live GPS" : "Route Not Started"}
                                </Text>
                            </View>
                        </View>

                        <View style={[styles.cardBox, { backgroundColor: cardBg, borderColor: borderCol }]}>
                            {isEnRoute ? (
                                <>
                                    <View style={styles.etaSplitRow}>
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.etaSmallLabel}>Pilot ETA</Text>
                                            <Text style={[styles.etaBigValue, { color: headingColor }]}>
                                                {etaMinutes != null ? `~${etaMinutes} min` : "Calculating..."}
                                            </Text>
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.etaSmallLabel}>Distance away</Text>
                                            <Text style={[styles.etaBigValue, { color: headingColor }]}>
                                                {distanceKm != null ? `${distanceKm} km` : "—"}
                                            </Text>
                                        </View>
                                    </View>

                                    <View style={styles.areaRow}>
                                        <Ionicons name="location-outline" size={16} color="#64748B" />
                                        <Text style={styles.areaText}>
                                            {booking?.pilotCurrentArea
                                                ? `Near ${booking.pilotCurrentArea}`
                                                : `Heading to ${booking?.address || "selected site"}`}
                                        </Text>
                                    </View>
                                </>
                            ) : (
                                <Text style={styles.waitingDesc}>
                                    Pilot has picked the job. Travel time & live distance will appear as soon as the pilot starts the route.
                                </Text>
                            )}
                        </View>
                    </View>
                )}

                {/* Booking Progress Timeline */}
                <View style={styles.sectionBlock}>
                    <Text style={[styles.sectionHeading, { color: headingColor }]}>Booking progress</Text>
                    <View style={[styles.cardBox, { backgroundColor: cardBg, borderColor: borderCol }]}>
                        {steps.map((step, index) => {
                            const isLast = index === steps.length - 1;
                            return (
                                <View key={step.key} style={styles.stepRow}>
                                    <View style={styles.stepLeftCol}>
                                        <View
                                            style={[
                                                styles.stepCircle,
                                                step.done
                                                    ? { backgroundColor: BRAND_GOLD, borderColor: BRAND_GOLD }
                                                    : { borderColor: "#CBD5E1", backgroundColor: "transparent" },
                                            ]}
                                        >
                                            {step.done && (
                                                <Ionicons name="checkmark" size={13} color="#FFFFFF" />
                                            )}
                                        </View>
                                        {!isLast && (
                                            <View
                                                style={[
                                                    styles.stepLine,
                                                    { backgroundColor: step.done ? BRAND_GOLD : "#E2E8F0" },
                                                ]}
                                            />
                                        )}
                                    </View>

                                    <View style={{ flex: 1, paddingBottom: isLast ? 0 : 16 }}>
                                        <View style={styles.stepTitleRow}>
                                            <Text
                                                style={[
                                                    styles.stepTitle,
                                                    { color: step.done ? headingColor : "#94A3B8" },
                                                ]}
                                            >
                                                {step.title}
                                            </Text>
                                            {step.current && (
                                                <View style={styles.currentBadge}>
                                                    <Text style={styles.currentBadgeText}>Current</Text>
                                                </View>
                                            )}
                                        </View>
                                        <Text style={styles.stepSubtitle}>{step.subtitle}</Text>
                                    </View>
                                </View>
                            );
                        })}
                    </View>
                </View>

                <View style={{ height: 32 }} />
            </ScrollView>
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
        paddingVertical: 14,
        borderBottomWidth: 1,
    },
    backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
    headerTitle: { fontSize: 17, fontWeight: "700" },
    scrollContent: { paddingHorizontal: 18, paddingTop: 16 },
    topMetaRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 10,
    },
    statusPill: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 999,
    },
    statusDot: { width: 7, height: 7, borderRadius: 4 },
    statusPillText: { fontSize: 11.5, fontWeight: "800", letterSpacing: 0.4 },
    bookingCode: { fontSize: 13.5, fontWeight: "700", color: "#64748B" },
    confirmedTitle: { fontSize: 22, fontWeight: "800", letterSpacing: -0.3 },
    serviceSubtitle: { fontSize: 15, fontWeight: "600", marginTop: 3 },
    slotSubtitle: { fontSize: 13.5, marginTop: 2, marginBottom: 16 },
    sectionBlock: { marginBottom: 20 },
    sectionHeaderRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 10,
    },
    sectionHeading: { fontSize: 16, fontWeight: "700", marginBottom: 10 },
    cardBox: { borderRadius: 14, borderWidth: 1, padding: 16 },
    waitingRow: { flexDirection: "row", alignItems: "center", gap: 12 },
    waitingTitle: { fontSize: 14.5, fontWeight: "700" },
    waitingDesc: { fontSize: 13, color: "#64748B", marginTop: 2, lineHeight: 18 },
    pilotRow: { flexDirection: "row", alignItems: "center", gap: 12 },
    avatarCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: "center",
        justifyContent: "center",
    },
    avatarText: { color: "#854D0E", fontSize: 15, fontWeight: "800" },
    pilotName: { fontSize: 15.5, fontWeight: "700" },
    pilotBadge: { fontSize: 12.5, color: "#64748B", marginTop: 2, fontWeight: "600" },
    callBtn: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        backgroundColor: BRAND_GOLD_SOFT,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 10,
    },
    callBtnText: { color: "#854D0E", fontSize: 13, fontWeight: "700" },
    liveTag: {
        backgroundColor: "#F1F5F9",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    liveTagText: { fontSize: 11.5, fontWeight: "700", color: "#475569" },
    etaSplitRow: { flexDirection: "row", gap: 14 },
    etaSmallLabel: { fontSize: 12.5, color: "#64748B", fontWeight: "500" },
    etaBigValue: { fontSize: 20, fontWeight: "800", marginTop: 3, fontVariant: ["tabular-nums"] },
    areaRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        marginTop: 14,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: "#F1F5F9",
    },
    areaText: { fontSize: 13.5, color: "#475569", fontWeight: "500" },
    stepRow: { flexDirection: "row", alignItems: "stretch" },
    stepLeftCol: { width: 28, alignItems: "center", marginRight: 10 },
    stepCircle: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 2,
        alignItems: "center",
        justifyContent: "center",
    },
    stepLine: { width: 2, flex: 1, marginTop: 4 },
    stepTitleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    stepTitle: { fontSize: 15, fontWeight: "700" },
    stepSubtitle: { fontSize: 13, color: "#64748B", marginTop: 2 },
    currentBadge: {
        backgroundColor: BRAND_GOLD_SOFT,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 999,
    },
    currentBadgeText: { color: "#854D0E", fontSize: 11, fontWeight: "700" },
});