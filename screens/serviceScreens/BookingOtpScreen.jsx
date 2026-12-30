import { errorText } from "../../utils/errorText";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    ActivityIndicator, Alert, Image, Linking, ScrollView, StyleSheet, Text, View } from "react-native";
import { TrackedTouchableOpacity as TouchableOpacity } from "../../components/TrackedTouchable";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import MapView, { Marker } from "react-native-maps";
import { getBookingTracking, getServiceEnrollmentById, getBookingPhotos, getBookingReview } from "../../service/serviceEnrollmentApi";
import { useTheme } from "../../contexts/ThemeContext";
import ReviewMediaStrip from "../../components/ReviewMediaStrip";
import TripSheet from "../../components/TripSheet";
import TripPromos from "../../components/TripPromos";

const BRAND_GOLD = "#eab308";
const BRAND_GOLD_SOFT = "#FEF9C3";
const POLL_MS = 5000;

const formatINR = (amount) => {
    const num = Math.round(Number(amount || 0));
    return `₹${num.toLocaleString("en-IN")}`;
};

const calculateDistanceKm = (lat1, lon1, lat2, lon2) => {
    if ([lat1, lon1, lat2, lon2].some((v) => v == null || Number.isNaN(Number(v)))) return null;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(Number(lat2) - Number(lat1));
    const dLon = toRad(Number(lon2) - Number(lon1));
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(Number(lat1))) * Math.cos(toRad(Number(lat2))) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    // 1.3 = straight line dooram ah road dooram aa maatha (backend um adhe use pannudhu)
    return Number((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 1.3).toFixed(1));
};

const estimateEtaMinutes = (distanceKm, avgSpeedKmph = 25) => {
    if (distanceKm == null || Number.isNaN(distanceKm)) return null;
    if (distanceKm <= 0.2) return 1;
    return Math.max(2, Math.round((distanceKm / avgSpeedKmph) * 60));
};

const cleanOtp = (raw) => {
    const digits = String(raw || "").replace(/\D/g, "");
    return digits ? digits.padStart(4, "0").slice(0, 4) : null;
};

const minutesAgo = (iso) => {
    if (!iso) return null;
    const diff = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
    return diff <= 0 ? "just now" : `${diff} min ago`;
};

const dateText = (iso) => {
    const d = iso ? new Date(iso) : null;
    if (!d || Number.isNaN(d.getTime())) return null;
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

const memberSinceText = (iso) => {
    if (!iso) return null;
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    const months = (new Date().getFullYear() - d.getFullYear()) * 12 + (new Date().getMonth() - d.getMonth());
    const label = d.toLocaleDateString("en-IN", { month: "short", year: "numeric" });
    if (months < 1) return `Joined ${label}`;
    if (months < 12) return `${label} (${months} mo)`;
    const years = Math.floor(months / 12);
    return `${label} (${years}+ yr${years > 1 ? "s" : ""})`;
};

export default function BookingOtpScreen({ route, navigation }) {
    const { booking: initialBooking, enrollmentId } = route.params || {};
    const [booking, setBooking] = useState(initialBooking || null);
    const [tracking, setTracking] = useState(null);
    const { isDark, colors } = useTheme();
    const insets = useSafeAreaInsets();
    const mapRef = useRef(null);
    const askedReview = useRef(false);
    const [reviewForm, setReviewForm] = useState(null); // null until loaded
    const [photos, setPhotos] = useState([]);
    const [mapReady, setMapReady] = useState(false);
    const [mapCovered, setMapCovered] = useState(260); // by the lowered sheet

    const targetId = enrollmentId || initialBooking?.id || booking?.id;

    const fetchLatest = useCallback(async () => {
        if (!targetId) return;

        try {
            const latest = await getServiceEnrollmentById(targetId);
            if (latest) setBooking((prev) => ({ ...(prev || {}), ...latest }));
        } catch (e) {
            console.warn("booking refresh failed", errorText(e));
        }

        try {
            if (typeof getBookingTracking !== "function") {
                console.warn("getBookingTracking is not exported from serviceEnrollmentApi.js");
                return;
            }
            const live = await getBookingTracking(targetId);
            if (live) setTracking(live);
        } catch (e) {
            console.warn(
                "tracking failed",
                e?.response?.status,
                errorText(e)
            );
        }
    }, [targetId]);

    useEffect(() => {
        fetchLatest();
        const timer = setInterval(fetchLatest, POLL_MS);
        return () => clearInterval(timer);
    }, [fetchLatest]);

    // ---- Status (pilot app la irundhu varra jobStatus) ----
    const jobStatus = tracking?.jobStatus || null; // ASSIGNED | ARRIVED | IN_PROGRESS | COMPLETED | CANCELLED
    const statusUpper = String(booking?.status || "PENDING").toUpperCase();

    const pilotName = tracking?.pilotName || booking?.assignedPilotName;
    const pilotPhone = tracking?.pilotPhone || booking?.assignedPilotPhone;
    const isPilotAssigned = Boolean(pilotName || booking?.assignedPilotId);

    const pilotLat = tracking?.pilotLat ?? booking?.pilotLat;
    const pilotLng = tracking?.pilotLng ?? booking?.pilotLng;
    const siteLat = tracking?.siteLat ?? booking?.siteLat;
    const siteLng = tracking?.siteLng ?? booking?.siteLng;
    const hasPilotLocation = pilotLat != null && pilotLng != null;

    const isCompleted = jobStatus === "COMPLETED" || statusUpper === "COMPLETED";
    // Cancelled / rejected: no pilot will come, so nothing to wait for
    const isClosed = !isCompleted && (jobStatus === "CANCELLED" || ["CANCELLED", "REJECTED", "DROPPED"].includes(statusUpper));
    const isOver = isCompleted || isClosed;
    const completedOn = isCompleted ? dateText(tracking?.completedAt || booking?.jobCompletedAt) : null;
    const isInProgress = !isCompleted && (jobStatus === "IN_PROGRESS" || statusUpper === "IN_PROGRESS");
    const isArrived = !isCompleted && !isInProgress && jobStatus === "ARRIVED";
    // Pilot "Start trip" press pannina location vara aarambikkum: adhu thaan En Route
    const isEnRoute = !isCompleted && !isInProgress && !isArrived && jobStatus === "ASSIGNED" && hasPilotLocation;

    const distanceKm = useMemo(() => {
        if (!isEnRoute) return null;
        return tracking?.distanceKm ?? calculateDistanceKm(pilotLat, pilotLng, siteLat, siteLng);
    }, [isEnRoute, tracking?.distanceKm, pilotLat, pilotLng, siteLat, siteLng]);

    const etaMinutes = useMemo(() => {
        if (!isEnRoute) return null;
        return tracking?.etaMinutes ?? estimateEtaMinutes(distanceKm);
    }, [isEnRoute, tracking?.etaMinutes, distanceKm]);

    // OTP: backend la irundhu mattum. App la random OTP create panna koodaadhu, pilot adha type pannina fail aagum.
    const activeOtp = cleanOtp(tracking?.startOtp || booking?.startJobOtp);
    const otpDigits = activeOtp ? activeOtp.split("") : ["-", "-", "-", "-"];

    const lastUpdate = minutesAgo(tracking?.pilotLocationUpdatedAt);
    const locationStale =
        tracking?.pilotLocationUpdatedAt &&
        Date.now() - new Date(tracking.pilotLocationUpdatedAt).getTime() > 3 * 60 * 1000;

    // Map: pilot um site um theriyura maadhiri zoom
    useEffect(() => {
        if (!mapRef.current || !mapReady || !isEnRoute) return;
        const pts = [{ latitude: pilotLat, longitude: pilotLng }];
        if (siteLat != null && siteLng != null) pts.push({ latitude: siteLat, longitude: siteLng });
        if (pts.length > 1) {
            mapRef.current.fitToCoordinates(pts, {
                edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
                animated: true,
            });
        } else {
            mapRef.current.animateToRegion({ ...pts[0], latitudeDelta: 0.03, longitudeDelta: 0.03 }, 500);
        }
    }, [isEnRoute, mapReady, mapCovered, pilotLat, pilotLng, siteLat, siteLng]);

    const pilotInitials = useMemo(() => {
        const name = (pilotName || "P").trim();
        return name
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase() || "")
            .join("");
    }, [pilotName]);

    // Each time the screen opens, so a review just given shows here instead of the button
    useFocusEffect(
        useCallback(() => {
            if (!isCompleted || !targetId) return undefined;
            let active = true;
            getBookingReview(targetId)
                .then((form) => {
                    if (!active) return;
                    setReviewForm(form);
                    if (form?.canReview && !askedReview.current) {
                        askedReview.current = true;
                        navigation.navigate("RatePilot", { bookingId: targetId });
                    }
                })
                .catch(() => { });
            return () => { active = false; };
        }, [isCompleted, targetId, navigation])
    );
    const myReview = reviewForm?.myReview;

    // Loaded once, not with the 5 second refresh: every answer has new links and the pictures would flicker
    useEffect(() => {
        if (!isCompleted || !targetId) return undefined;
        let active = true;
        getBookingPhotos(targetId)
            .then((list) => active && setPhotos(list))
            .catch(() => { });
        return () => { active = false; };
    }, [isCompleted, targetId]);

    const handleCopyInfo = () => {
        if (!activeOtp) {
            Alert.alert("Start Job OTP", "Your OTP is being generated. Please wait a moment.");
            return;
        }
        Alert.alert(
            "Start Job OTP",
            `Booking #${booking?.serviceEnrollmentId || booking?.id || ""}\nYour 4-digit OTP is: ${activeOtp}\n\nShare this only when the pilot arrives at your site.`
        );
    };

    const handleCallPilot = () => {
        if (pilotPhone) Linking.openURL(`tel:${pilotPhone}`);
    };

    const headingColor = isDark ? colors.text : "#0F172A";
    const cardBg = isDark ? colors.card : "#FFFFFF";
    const borderCol = isDark ? colors.border : "#E2E8F0";

    const liveTagText = isArrived
        ? "Arrived"
        : isInProgress
            ? "In progress"
            : isCompleted
                ? "Completed"
                : "Route Not Started";

    const steps = [
        {
            key: "paid",
            title: "Paid",
            subtitle: "Payment confirmed",
            done: true,
            current: !isPilotAssigned && !isCompleted,
        },
        {
            key: "assigned",
            title: "Assigned",
            subtitle: isPilotAssigned
                ? `${pilotName || "Your pilot"} picked your booking`
                : isCompleted
                    ? "Pilot assigned by our team"
                    : "Waiting for pilot to pick job",
            done: isPilotAssigned || isCompleted,
            current: isPilotAssigned && !isEnRoute && !isArrived && !isInProgress && !isCompleted,
        },
        {
            key: "en_route",
            title: "En Route",
            subtitle: isEnRoute
                ? etaMinutes
                    ? `Pilot on the way • ~${etaMinutes} min away`
                    : "Pilot started route to your location"
                : "Pilot starts travel to site",
            done: isEnRoute || isArrived || isInProgress || isCompleted,
            current: isEnRoute,
        },
        {
            key: "arrived",
            title: "Arrived",
            subtitle: isArrived ? "Pilot is at your site. Share the OTP to start" : "Pilot reaches your site",
            done: isArrived || isInProgress || isCompleted,
            current: isArrived,
        },
        {
            key: "in_progress",
            title: "In Progress",
            subtitle: "Service started after OTP verification",
            done: isInProgress || isCompleted,
            current: isInProgress,
        },
        {
            key: "completed",
            title: "Completed",
            subtitle: completedOn ? `Finished on ${completedOn}` : "Drone operation finished",
            done: isCompleted,
            current: isCompleted,
        },
    ];

    const summaryCard = (
        <View style={[styles.summaryCard, { backgroundColor: cardBg, borderColor: borderCol }]}>
            <Text style={[styles.serviceName, { color: headingColor }]}>
                {booking?.serviceName || booking?.service || "Drone Service"}
            </Text>
            {booking?.packageName && (
                <Text style={[styles.metaText, { color: isDark ? colors.textSecondary : "#475569" }]}>
                    Package: {booking.packageName}
                </Text>
            )}
            <Text style={[styles.metaText, { color: isDark ? colors.textSecondary : "#64748B" }]}>
                {booking?.bookingDate || booking?.date} • {booking?.slotTime || booking?.time}
            </Text>
            {booking?.amount != null && (
                <Text style={styles.amountText}>Amount Paid: {formatINR(booking.amount)}</Text>
            )}
        </View>
    );

    const pilotRow = (
        <View style={styles.pilotRow}>
            {tracking?.pilotPhoto ? (
                <Image source={{ uri: tracking.pilotPhoto }} style={styles.avatarCircle} />
            ) : (
                <View style={[styles.avatarCircle, { backgroundColor: BRAND_GOLD_SOFT }]}>
                    <Text style={styles.avatarText}>{pilotInitials}</Text>
                </View>
            )}

            <View style={{ flex: 1 }}>
                <Text style={[styles.pilotName, { color: headingColor }]}>{pilotName}</Text>
                <Text style={styles.pilotBadge}>
                    ★ RPC Verified Pilot
                    {tracking?.pilotRating ? ` • ${Number(tracking.pilotRating).toFixed(1)}` : ""}
                </Text>
            </View>

            {Boolean(pilotPhone) && !isCompleted && (
                <TouchableOpacity onPress={handleCallPilot} style={styles.callBtn}>
                    <Ionicons name="call" size={16} color="#854D0E" />
                    <Text style={styles.callBtnText}>Call</Text>
                </TouchableOpacity>
            )}
        </View>
    );

    const pilotInfo = (
        <>
            <View style={[styles.pilotInfoGrid, { borderTopColor: borderCol }]}>
                <View style={styles.pilotInfoItem}>
                    <Ionicons name="ribbon-outline" size={16} color="#A16207" />
                    <View style={{ flex: 1 }}>
                        <Text style={styles.pilotInfoLabel}>Experience</Text>
                        <Text style={[styles.pilotInfoValue, { color: headingColor }]}>
                            {tracking?.pilotExperienceYears != null
                                ? `${tracking.pilotExperienceYears} yr${tracking.pilotExperienceYears === 1 ? "" : "s"}`
                                : "—"}
                        </Text>
                    </View>
                </View>

                <View style={styles.pilotInfoItem}>
                    <Ionicons name="calendar-outline" size={16} color="#A16207" />
                    <View style={{ flex: 1 }}>
                        <Text style={styles.pilotInfoLabel}>VOne Operator since</Text>
                        <Text style={[styles.pilotInfoValue, { color: headingColor }]} numberOfLines={1}>
                            {memberSinceText(tracking?.pilotMemberSince) || "—"}
                        </Text>
                    </View>
                </View>

                <View style={styles.pilotInfoItem}>
                    <Ionicons name="checkmark-done-outline" size={16} color="#A16207" />
                    <View style={{ flex: 1 }}>
                        <Text style={styles.pilotInfoLabel}>Jobs completed</Text>
                        <Text style={[styles.pilotInfoValue, { color: headingColor }]}>
                            {tracking?.pilotCompletedJobs ?? 0}
                        </Text>
                    </View>
                </View>

                <View style={styles.pilotInfoItem}>
                    <Ionicons name="airplane-outline" size={16} color="#A16207" />
                    <View style={{ flex: 1 }}>
                        <Text style={styles.pilotInfoLabel}>Drone model</Text>
                        <Text style={[styles.pilotInfoValue, { color: headingColor }]} numberOfLines={1}>
                            {tracking?.droneModel || "—"}
                        </Text>
                    </View>
                </View>
            </View>

            <View style={[styles.uinRow, { borderTopColor: borderCol }]}>
                <Ionicons name="shield-checkmark-outline" size={16} color="#64748B" />
                <Text style={styles.pilotInfoLabel}>Drone UIN</Text>
                <Text style={[styles.uinValue, { color: headingColor }]} numberOfLines={1}>
                    {tracking?.droneUin || "Not provided"}
                </Text>
                {tracking?.droneUin ? (
                    <View style={[styles.uinBadge, !tracking?.droneUinVerified && { backgroundColor: "#F1F5F9" }]}>
                        <Text style={[styles.uinBadgeText, !tracking?.droneUinVerified && { color: "#64748B" }]}>
                            {tracking?.droneUinVerified ? "✓ DGCA Verified" : "Verification pending"}
                        </Text>
                    </View>
                ) : null}
            </View>
        </>
    );

    const bookingProgress = !isClosed && (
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
                                    {step.done && <Ionicons name="checkmark" size={13} color="#FFFFFF" />}
                                </View>
                                {!isLast && (
                                    <View
                                        style={[styles.stepLine, { backgroundColor: step.done ? BRAND_GOLD : "#E2E8F0" }]}
                                    />
                                )}
                            </View>

                            <View style={{ flex: 1, paddingBottom: isLast ? 0 : 14 }}>
                                <View style={styles.stepTitleRow}>
                                    <Text style={[styles.stepTitle, { color: step.done ? headingColor : "#94A3B8" }]}>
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
    );

    // Pilot on the way: the map fills the page and the details are on a sheet that can be pulled up
    if (isEnRoute) {
        return (
            <SafeAreaView edges={["top", "left", "right"]} style={[styles.container, { backgroundColor: cardBg }]}>
                <TripSheet
                    backgroundColor={cardBg}
                    bottomInset={insets.bottom}
                    onRest={setMapCovered}
                    map={
                        <MapView
                            ref={mapRef}
                            style={StyleSheet.absoluteFill}
                            mapPadding={{ top: 60, right: 0, bottom: mapCovered, left: 0 }}
                            onMapReady={() => setMapReady(true)}
                            initialRegion={{
                                latitude: pilotLat,
                                longitude: pilotLng,
                                latitudeDelta: 0.05,
                                longitudeDelta: 0.05,
                            }}
                        >
                            {siteLat != null && siteLng != null && (
                                <Marker
                                    coordinate={{ latitude: siteLat, longitude: siteLng }}
                                    title="Your location"
                                    pinColor="#1E3A8A"
                                />
                            )}
                            <Marker coordinate={{ latitude: pilotLat, longitude: pilotLng }} title={pilotName}>
                                <View style={styles.pilotPin}>
                                    <Ionicons name="navigate" size={15} color="#fff" />
                                </View>
                            </Marker>
                        </MapView>
                    }
                    header={
                        <View style={styles.tripHeader}>
                            <View style={styles.tripTitleRow}>
                                <Text style={[styles.tripTitle, { color: headingColor }]}>Pilot is on the way</Text>
                                <Text style={styles.tripEta}>
                                    {[etaMinutes != null && `${etaMinutes} min`, distanceKm != null && `${distanceKm} km`].filter(Boolean).join(", ")}
                                </Text>
                            </View>
                            {lastUpdate && (
                                <Text style={[styles.updatedText, locationStale && { color: "#B45309" }]}>
                                    {locationStale
                                        ? `Pilot's location last updated ${lastUpdate} (weak network)`
                                        : `Updated ${lastUpdate}`}
                                </Text>
                            )}
                            {siteLat == null && (
                                <Text style={styles.updatedText}>
                                    ETA not available because your site location wasn't shared at booking.
                                </Text>
                            )}
                        </View>
                    }
                    top={
                        <>
                            <View style={[styles.tripPilot, { borderTopColor: borderCol }]}>{pilotRow}</View>
                            <View style={styles.tripOtp}>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.otpHeading}>Start Job OTP</Text>
                                    <Text style={styles.tripOtpNote}>Share only when pilot arrives</Text>
                                </View>
                                <View style={styles.tripDigits} accessible accessibilityLabel={`OTP ${otpDigits.join(" ")}`}>
                                    {otpDigits.map((digit, index) => (
                                        <Text key={index} style={styles.tripDigit}>{digit}</Text>
                                    ))}
                                </View>
                            </View>
                        </>
                    }
                >
                    {(open) => (
                        <>
                            {/* Nobody waiting for a pilot we lost sight of wants an ad */}
                            {!locationStale && <TripPromos open={open} />}
                            {bookingProgress}
                            {summaryCard}
                            <View style={[styles.cardBox, { backgroundColor: cardBg, borderColor: borderCol }]}>
                                <Text style={[styles.sectionHeading, { color: headingColor, marginBottom: 0 }]}>Pilot details</Text>
                                {pilotInfo}
                            </View>
                        </>
                    )}
                </TripSheet>
                <TouchableOpacity
                    onPress={() => navigation.navigate("MyBookings")}
                    style={[styles.tripBack, { top: insets.top + 12, backgroundColor: cardBg }]}
                    accessibilityRole="button"
                    accessibilityLabel="Back to my bookings"
                >
                    <Ionicons name="chevron-back" size={22} color={headingColor} />
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.background : "#F8FAFC" }]}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: cardBg, borderBottomColor: borderCol }]}>
                <TouchableOpacity onPress={() => navigation.navigate("MyBookings")} style={styles.backBtn} hitSlop={10}>
                    <Ionicons name="chevron-back" size={22} color={headingColor} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: headingColor }]}>
                    {isOver ? "Service Details" : "Start Job OTP & Tracking"}
                </Text>
                <View style={{ width: 36 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Payment Completed Badge + Booking ID */}
                <View style={styles.topRow}>
                    <View style={styles.paidPill}>
                        <Ionicons name="checkmark-circle" size={16} color="#15803D" />
                        <Text style={styles.paidPillText}>Payment Completed</Text>
                    </View>
                    <Text style={styles.codeText}>#{booking?.serviceEnrollmentId || booking?.id || "VR-BOOKING"}</Text>
                </View>

                {/* Booking Summary Card */}
                {summaryCard}

                {/* OTP Card: job start aagura varaikkum mattum */}
                {!isInProgress && !isOver ? (
                    <View style={styles.otpCard}>
                        <View style={styles.otpTopBar}>
                            <View style={styles.otpTitleRow}>
                                <Ionicons name="lock-closed" size={16} color="#FEF08A" />
                                <Text style={styles.otpHeading}>Start Job OTP</Text>
                            </View>
                            <TouchableOpacity onPress={handleCopyInfo} style={styles.viewOtpBtn}>
                                <Text style={styles.viewOtpBtnText}>Show OTP</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.digitsRow}>
                            {otpDigits.map((digit, index) => (
                                <View key={index} style={styles.digitBox}>
                                    <Text style={styles.digitText}>{digit}</Text>
                                </View>
                            ))}
                        </View>

                        <Text style={styles.otpFooterNote}>
                            {isArrived ? "Pilot has arrived. Share this OTP now" : "Share only when pilot arrives"}
                        </Text>
                    </View>
                ) : null}

                {/* Assigned Pilot Section */}
                <View style={styles.sectionBlock}>
                    <Text style={[styles.sectionHeading, { color: headingColor }]}>
                        {isCompleted ? "Service done by" : isClosed ? "Booking status" : "Assigned pilot"}
                    </Text>

                    {isClosed || (isCompleted && !isPilotAssigned) ? (
                        <View style={[styles.cardBox, { backgroundColor: cardBg, borderColor: borderCol }]}>
                            <View style={styles.waitingRow}>
                                <Ionicons
                                    name={isCompleted ? "checkmark-circle" : "close-circle"}
                                    size={24}
                                    color={isCompleted ? "#15803D" : "#DC2626"}
                                />
                                <View style={{ flex: 1 }}>
                                    <Text style={[styles.waitingTitle, { color: headingColor }]}>
                                        {isCompleted ? "Vayuratha team" : "This booking is closed"}
                                    </Text>
                                    <Text style={styles.waitingDesc}>
                                        {isCompleted
                                            ? "Your service is completed. Pilot details were not recorded for this booking."
                                            : "It was cancelled or not accepted, so no pilot will visit."}
                                    </Text>
                                </View>
                            </View>
                        </View>
                    ) : !isPilotAssigned ? (
                        <View style={[styles.cardBox, { backgroundColor: cardBg, borderColor: borderCol }]}>
                            <View style={styles.waitingRow}>
                                <ActivityIndicator size="small" color={BRAND_GOLD} />
                                <View style={{ flex: 1 }}>
                                    <Text style={[styles.waitingTitle, { color: headingColor }]}>
                                        Waiting for a pilot to pick your job
                                    </Text>
                                    <Text style={styles.waitingDesc}>
                                        Pilot details will appear here as soon as a pilot picks your booking.
                                    </Text>
                                </View>
                            </View>
                        </View>
                    ) : (
                        <View style={[styles.cardBox, { backgroundColor: cardBg, borderColor: borderCol }]}>
                            {pilotRow}

                            {pilotInfo}
                        </View>
                    )}
                </View>

                {/* Live Timing Section */}
                {isPilotAssigned && !isClosed && (
                    <View style={styles.sectionBlock}>
                        <View style={styles.sectionHeaderRow}>
                            <Text style={[styles.sectionHeading, { color: headingColor, marginBottom: 0 }]}>
                                {isCompleted ? "Service status" : "Live timing"}
                            </Text>
                            <View style={styles.liveTag}>
                                <Text style={styles.liveTagText}>{liveTagText}</Text>
                            </View>
                        </View>

                        <View style={[styles.cardBox, { backgroundColor: cardBg, borderColor: borderCol }]}>
                            {isArrived ? (
                                <View style={styles.waitingRow}>
                                    <Ionicons name="location" size={22} color="#15803D" />
                                    <Text style={[styles.waitingTitle, { color: headingColor, flex: 1 }]}>
                                        Pilot has reached your site. Share the OTP above to start the service.
                                    </Text>
                                </View>
                            ) : isInProgress ? (
                                <Text style={styles.waitingDesc}>Service is in progress.</Text>
                            ) : isCompleted ? (
                                <View>
                                    <Text style={styles.waitingDesc}>Service completed. Thank you for choosing Vayuratha!</Text>
                                    {myReview ? (
                                        <View style={[styles.reviewBox, { borderTopColor: borderCol }]}>
                                            <Text style={[styles.stepTitle, { color: headingColor }]}>Your review</Text>
                                            <View style={styles.reviewStars} accessibilityLabel={`${myReview.rating} out of 5 stars`}>
                                                {[1, 2, 3, 4, 5].map((n) => (
                                                    <Ionicons
                                                        key={n}
                                                        name={n <= myReview.rating ? "star" : "star-outline"}
                                                        size={20}
                                                        color={n <= myReview.rating ? BRAND_GOLD : "#CBD5E1"}
                                                    />
                                                ))}
                                            </View>
                                            {myReview.tags?.length > 0 && (
                                                <Text style={styles.waitingDesc}>{myReview.tags.join(" • ")}</Text>
                                            )}
                                            {!!myReview.comment && (
                                                <Text style={[styles.reviewComment, { color: headingColor }]}>“{myReview.comment}”</Text>
                                            )}
                                        </View>
                                    ) : reviewForm?.canReview ? (
                                        <TouchableOpacity
                                            onPress={() => navigation.navigate("RatePilot", { bookingId: targetId })}
                                            style={[styles.trackButton, { marginTop: 12, height: 44 }]}
                                        >
                                            <Ionicons name="star" size={16} color="#FFFFFF" />
                                            <Text style={[styles.trackButtonText, { fontSize: 14 }]}>Rate your pilot</Text>
                                        </TouchableOpacity>
                                    ) : null}
                                </View>
                            ) : (
                                <Text style={styles.waitingDesc}>
                                    Pilot has picked the job. Travel time & live distance will appear as soon as the pilot starts the route.
                                </Text>
                            )}
                        </View>
                    </View>
                )}

                {/* Work proof from the pilot */}
                {photos.length > 0 && (
                    <View style={styles.sectionBlock}>
                        <Text style={[styles.sectionHeading, { color: headingColor }]}>Work photos</Text>
                        <View style={[styles.cardBox, { backgroundColor: cardBg, borderColor: borderCol }]}>
                            {[["BEFORE", "Before"], ["AFTER", "After"]].map(([stage, label]) => {
                                const media = photos.filter((p) => p.stage === stage);
                                return media.length > 0 ? (
                                    <View key={stage}>
                                        <Text style={[styles.stepTitle, { color: headingColor }]}>{label}</Text>
                                        <ReviewMediaStrip media={media} />
                                    </View>
                                ) : null;
                            })}
                        </View>
                    </View>
                )}

                {/* Booking Progress Timeline */}
                {bookingProgress}

                <View style={{ height: 110 }} />
            </ScrollView>

            {/* Bottom Action */}
            <View
                style={[
                    styles.bottomBar,
                    { backgroundColor: cardBg, borderTopColor: borderCol, paddingBottom: Math.max(insets.bottom, 14) },
                ]}
            >
                <TouchableOpacity activeOpacity={0.85} onPress={() => navigation.navigate("MyBookings")} style={styles.trackButton}>
                    <Text style={styles.trackButtonText}>View My Bookings</Text>
                    <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                </TouchableOpacity>
            </View>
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
    scrollContent: { paddingHorizontal: 18, paddingTop: 18 },
    topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
    paidPill: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        backgroundColor: "#DCFCE7",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 999,
    },
    paidPillText: { color: "#15803D", fontSize: 12.5, fontWeight: "700" },
    codeText: { fontSize: 13.5, fontWeight: "700", color: "#64748B" },
    summaryCard: { borderRadius: 14, borderWidth: 1, padding: 16, marginBottom: 18, gap: 4 },
    serviceName: { fontSize: 18, fontWeight: "800" },
    metaText: { fontSize: 13.5, fontWeight: "500" },
    amountText: { fontSize: 14, fontWeight: "700", color: "#A16207", marginTop: 4 },
    otpCard: { backgroundColor: "#1E293B", borderRadius: 18, padding: 20, marginBottom: 18 },
    otpTopBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
    otpTitleRow: { flexDirection: "row", alignItems: "center", gap: 7 },
    otpHeading: { color: "#F8FAFC", fontSize: 14, fontWeight: "700" },
    viewOtpBtn: { backgroundColor: "rgba(255,255,255,0.14)", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    viewOtpBtnText: { color: "#FEF08A", fontSize: 12, fontWeight: "700" },
    digitsRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
    digitBox: {
        flex: 1,
        height: 58,
        borderRadius: 12,
        backgroundColor: "rgba(255,255,255,0.12)",
        alignItems: "center",
        justifyContent: "center",
    },
    digitText: { color: "#FFFFFF", fontSize: 24, fontWeight: "800", fontVariant: ["tabular-nums"] },
    otpFooterNote: { color: "#CBD5E1", fontSize: 13 },
    sectionBlock: { marginBottom: 18 },
    sectionHeaderRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
    sectionHeading: { fontSize: 16, fontWeight: "700", marginBottom: 10 },
    cardBox: { borderRadius: 14, borderWidth: 1, padding: 16 },
    waitingRow: { flexDirection: "row", alignItems: "center", gap: 12 },
    waitingTitle: { fontSize: 14.5, fontWeight: "700" },
    waitingDesc: { fontSize: 13, color: "#64748B", marginTop: 2, lineHeight: 18 },
    pilotRow: { flexDirection: "row", alignItems: "center", gap: 12 },
    avatarCircle: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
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
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        backgroundColor: "#F1F5F9",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    pilotInfoGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        marginTop: 14,
        paddingTop: 12,
        borderTopWidth: 1,
        rowGap: 12,
    },
    pilotInfoItem: { width: "50%", flexDirection: "row", alignItems: "flex-start", gap: 8, paddingRight: 8 },
    pilotInfoLabel: { fontSize: 11.5, color: "#64748B", fontWeight: "500" },
    pilotInfoValue: { fontSize: 14, fontWeight: "700", marginTop: 1 },
    uinRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
    },
    uinValue: { flex: 1, fontSize: 13.5, fontWeight: "800", letterSpacing: 0.5, fontVariant: ["tabular-nums"] },
    uinBadge: { backgroundColor: "#DCFCE7", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
    uinBadgeText: { fontSize: 11, fontWeight: "700", color: "#15803D" },
    liveTagText: { fontSize: 11.5, fontWeight: "700", color: "#475569" },
    pilotPin: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: BRAND_GOLD,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 2,
        borderColor: "#fff",
    },
    updatedText: { fontSize: 12, color: "#64748B", marginTop: 4 },
    tripHeader: { paddingHorizontal: 18, paddingBottom: 12 },
    tripTitleRow: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 10 },
    tripTitle: { fontSize: 19, fontWeight: "800", flexShrink: 1 },
    tripEta: { fontSize: 14, fontWeight: "600", color: "#475569", fontVariant: ["tabular-nums"] },
    tripPilot: { borderTopWidth: 1, paddingVertical: 12 },
    tripOtp: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        backgroundColor: "#1E293B",
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        marginBottom: 18,
    },
    tripOtpNote: { color: "#CBD5E1", fontSize: 12, marginTop: 1 },
    tripDigits: { flexDirection: "row", gap: 5 },
    tripDigit: {
        width: 30,
        height: 36,
        lineHeight: 36,
        borderRadius: 7,
        overflow: "hidden",
        textAlign: "center",
        backgroundColor: "#FFFFFF",
        color: "#0F172A",
        fontSize: 18,
        fontWeight: "800",
    },
    tripBack: {
        position: "absolute",
        left: 14,
        width: 42,
        height: 42,
        borderRadius: 21,
        alignItems: "center",
        justifyContent: "center",
        elevation: 4,
        shadowColor: "#000000",
        shadowOpacity: 0.2,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 1 },
    },
    reviewBox: { marginTop: 12, paddingTop: 12, borderTopWidth: 1 },
    reviewStars: { flexDirection: "row", gap: 4, marginTop: 8, marginBottom: 4 },
    reviewComment: { fontSize: 13.5, fontStyle: "italic", marginTop: 6, lineHeight: 19 },
    stepRow: { flexDirection: "row", alignItems: "stretch" },
    stepLeftCol: { width: 28, alignItems: "center", marginRight: 10 },
    stepCircle: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: "center", justifyContent: "center" },
    stepLine: { width: 2, flex: 1, marginTop: 4 },
    stepTitleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    stepTitle: { fontSize: 15, fontWeight: "700" },
    stepSubtitle: { fontSize: 13, color: "#64748B", marginTop: 2 },
    currentBadge: { backgroundColor: BRAND_GOLD_SOFT, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
    currentBadgeText: { color: "#854D0E", fontSize: 11, fontWeight: "700" },
    bottomBar: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        paddingHorizontal: 18,
        paddingTop: 12,
        borderTopWidth: 1,
    },
    trackButton: {
        backgroundColor: BRAND_GOLD,
        height: 52,
        borderRadius: 12,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
    },
    trackButtonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
});