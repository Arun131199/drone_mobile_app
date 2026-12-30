import { Ionicons } from "@expo/vector-icons";
import {
    ActivityIndicator, Alert, Image, ScrollView, Text, View, StyleSheet, Animated, Dimensions, Platform } from "react-native";
import { TrackedModal as Modal } from "../../components/TrackedTouchable";
import {
    TrackedRefreshControl as RefreshControl,
    TrackedTouchableOpacity as TouchableOpacity,
    TrackedTouchableWithoutFeedback as TouchableWithoutFeedback,
} from "../../components/TrackedTouchable";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { getUserOrders } from "../../service/productApi";
import { getMyServiceBookings } from "../../service/serviceEnrollmentApi";
import { getServiceById, getServicePackages } from "../../service/serviceApi";
import { mapServiceToUI } from "../../utils/serviceMapper";
import { errorText } from "../../utils/errorText";
import { buyAgain } from "../../redux/cartActions";
import { useTheme } from "../../contexts/ThemeContext";
import CancelBookingSheet from "../../components/CancelBookingSheet";
import RescheduleBookingSheet from "../../components/RescheduleBookingSheet";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const BRAND_GOLD = "#eab308";
const BRAND_GOLD_DARK = "#A16207";
const BRAND_GOLD_SOFT = "#FEF9C3";
const BRAND_GOLD_GLOW = "rgba(234, 179, 8, 0.12)";

const CATEGORIES = [
    { key: "all", label: "All", icon: "apps-outline" },
    { key: "service", label: "Services", icon: "airplane-outline" },
    { key: "product", label: "Products", icon: "cube-outline" },
    { key: "course", label: "Courses", icon: "school-outline" },
];

const STATUS_COLORS = {
    Confirmed: { label: "Confirmed", color: "#059669", bg: "#ECFDF5", border: "#A7F3D0", icon: "checkmark-circle" },
    Pending: { label: "Pending", color: "#D97706", bg: "#FFFBEB", border: "#FDE68A", icon: "time-outline" },
    Completed: { label: "Completed", color: "#A16207", bg: "#FEF9C3", border: "#FDE047", icon: "checkmark-done-circle" },
    Cancelled: { label: "Cancelled", color: "#DC2626", bg: "#FEF2F2", border: "#FECACA", icon: "close-circle" },
};

const CATEGORY_BADGES = {
    service: { bg: "#FEF3C7", color: "#B45309", label: "SERVICE", icon: "airplane" },
    course: { bg: "#EDE9FE", color: "#6D28D9", label: "COURSE", icon: "school" },
    product: { bg: "#DBEAFE", color: "#1D4ED8", label: "PRODUCT", icon: "cube" },
};

// Refund status – cancel aana service card la kaatum
const REFUND_INFO = {
    PENDING: { text: "Refund initiated · 5–7 working days", color: "#D97706", icon: "time-outline" },
    PROCESSED: { text: "Refund processed", color: "#16A34A", icon: "checkmark-circle" },
    FAILED: { text: "Refund in progress – our team is on it", color: "#DC2626", icon: "alert-circle" },
};

// Indha status la irundha cancel panna mudiyadhu (backend um check pannum)
const CLOSED_BOOKING = ["CANCELLED", "COMPLETED", "REJECTED", "DROPPED"];
const PILOT_AT_SITE = ["ARRIVED", "IN_PROGRESS", "COMPLETED", "CANCELLED"];

const formatINR = (v) => `₹${Math.round(Number(v || 0)).toLocaleString("en-IN")}`;

export default function MyBookingsScreen() {
    const currentUser = useSelector((state) => state.auth.user);
    const reduxBookings = useSelector((state) => state.booking?.bookings || []);
    const [bookings, setBookings] = useState([]);
    const [loadingBookings, setLoadingBookings] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState("all");
    const navigation = useNavigation();
    const [openFilter, setOpenFilter] = useState(false);
    const [service, setService] = useState(null);
    const [rescheduleTarget, setRescheduleTarget] = useState(null);
    const [againId, setAgainId] = useState(null); // order whose Buy again / Book again is loading
    const dispatch = useDispatch();
    const [cancelTarget, setCancelTarget] = useState(null); // cancel sheet open aana booking
    const { isDark, colors } = useTheme();

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.92)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const headerGlow = useRef(new Animated.Value(0)).current;

    const statusOptions = [
        { label: "Pending", value: "Pending" },
        { label: "Confirmed", value: "Confirmed" },
        { label: "Completed", value: "Completed" },
        { label: "Cancelled", value: "Cancelled" },
    ];

    const mapOrderStatus = (status) => {
        if (["DELIVERED"].includes(status)) return "Completed";
        if (["CANCELLED", "RETURNED", "REFUNDED"].includes(status)) return "Cancelled";
        if (["PENDING"].includes(status)) return "Pending";
        return "Confirmed";
    };

    const mapServiceStatus = (status) => {
        if (["COMPLETED"].includes(status)) return "Completed";
        if (["CANCELLED", "REJECTED", "DROPPED"].includes(status)) return "Cancelled";
        if (["PENDING", "UNDER_REVIEW", "PAYMENT_PENDING"].includes(status)) return "Pending";
        return "Confirmed";
    };

    const canCancelService = (item) =>
        item.type === "service" &&
        !String(item.id).startsWith("local-") &&
        !CLOSED_BOOKING.includes(String(item.rawStatus || "").toUpperCase()) &&
        !PILOT_AT_SITE.includes(String(item.pilotJobStatus || "").toUpperCase());

    const loadAllBookings = useCallback(async (showLoader = true) => {
        if (showLoader) setLoadingBookings(true);
        try {
            const [orders, serviceBookings] = await Promise.all([
                currentUser?.id ? getUserOrders(currentUser.id).catch(() => []) : Promise.resolve([]),
                currentUser?.email ? getMyServiceBookings(currentUser.email).catch(() => []) : Promise.resolve([]),
            ]);

            const mappedOrders = (Array.isArray(orders) ? orders : []).map((o) => {
                const firstTitle = String(o.items?.[0]?.productName || "").toLowerCase();
                const isCourseOrder =
                    firstTitle.includes("course") ||
                    firstTitle.includes("training") ||
                    firstTitle.includes("rpc") ||
                    String(o.orderType || "").toUpperCase() === "COURSE";

                return {
                    id: `product-${o.id}`,
                    rawId: o.id,
                    type: isCourseOrder ? "course" : "product",
                    status: mapOrderStatus(o.orderStatus),
                    rawStatus: o.orderStatus,
                    refundAmount: o.refundAmount,
                    refundStatus: o.refundStatus,
                    serviceImage: o.items?.[0]?.productImage || null,
                    service: o.items?.map((i) => i.productName).join(", ") || "Product Order",
                    name: o.customerName,
                    mobile: o.customerMobile,
                    email: o.customerEmail,
                    date: o.orderedAt
                        ? new Date(o.orderedAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                        })
                        : "-",
                    time: `₹${o.totalAmount}`,
                    sortDate: o.orderedAt,
                    rawData: o,
                };
            });

            const mappedServices = (Array.isArray(serviceBookings) ? serviceBookings : []).map((s) => ({
                id: `service-${s.id}`,
                rawId: s.id,
                serviceEnrollmentId: s.serviceEnrollmentId,
                type: "service",
                status: mapServiceStatus(s.status),
                rawStatus: s.status,
                pilotJobStatus: s.pilotJobStatus,
                serviceImage: null,
                service: s.serviceName,
                serviceName: s.serviceName,
                packageName: s.packageName,
                amount: s.amount,
                paymentStatus: s.paymentStatus,
                startJobOtp: s.startJobOtp || currentUser?.serviceOtp || null,
                address: s.address,
                name: s.fullName,
                mobile: s.mobileNumber,
                email: s.email,
                date: s.bookingDate,
                bookingDate: s.bookingDate,
                time: s.slotTime,
                slotTime: s.slotTime,
                assignedPilotId: s.assignedPilotId,
                assignedPilotName: s.assignedPilotName,
                assignedPilotPhone: s.assignedPilotPhone,
                pilotLat: s.pilotLat,
                pilotLng: s.pilotLng,
                siteLat: s.siteLat,
                siteLng: s.siteLng,
                pilotCurrentArea: s.pilotCurrentArea,
                // cancel + refund
                cancelReasonText: s.cancelReasonText,
                cancellationFee: s.cancellationFee,
                refundAmount: s.refundAmount,
                refundStatus: s.refundStatus,
                sortDate: s.createdAt,
                rawData: s,
            }));

            const apiServiceIds = new Set(mappedServices.map((item) => String(item.rawId)));
            const localExtraServices = (Array.isArray(reduxBookings) ? reduxBookings : [])
                .filter((rb) => !apiServiceIds.has(String(rb.id)))
                .map((rb) => ({
                    id: `local-service-${rb.id}`,
                    rawId: rb.id,
                    serviceEnrollmentId: rb.serviceEnrollmentId,
                    type: "service",
                    status: mapServiceStatus(rb.status),
                    rawStatus: rb.status || "PENDING",
                    serviceImage: rb.serviceImage || null,
                    service: rb.service || rb.serviceName || "Drone Service",
                    serviceName: rb.service || rb.serviceName || "Drone Service",
                    packageName: rb.packageName,
                    amount: rb.amount,
                    paymentStatus: rb.paymentStatus || "PAID",
                    startJobOtp: rb.startJobOtp || currentUser?.serviceOtp || null,
                    address: rb.address,
                    name: rb.name,
                    mobile: rb.mobile,
                    email: rb.email,
                    date: rb.date,
                    bookingDate: rb.date,
                    time: rb.time,
                    slotTime: rb.time,
                    sortDate: new Date().toISOString(),
                    rawData: rb,
                }));

            const combined = [...localExtraServices, ...mappedServices, ...mappedOrders].sort(
                (a, b) => new Date(b.sortDate || 0) - new Date(a.sortDate || 0)
            );

            setBookings(combined);
        } catch {
           
        } finally {
            if (showLoader) setLoadingBookings(false);
        }
    }, [currentUser?.id, currentUser?.email, currentUser?.serviceOtp, reduxBookings]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        try {
            await loadAllBookings(false);
        } finally {
            setRefreshing(false);
        }
    }, [loadAllBookings]);

    useFocusEffect(
        useCallback(() => {
            loadAllBookings();
        }, [loadAllBookings])
    );

    useEffect(() => {
        const loop = Animated.loop(
            Animated.sequence([
                Animated.timing(headerGlow, { toValue: 1, duration: 2000, useNativeDriver: true }),
                Animated.timing(headerGlow, { toValue: 0, duration: 2000, useNativeDriver: true }),
            ])
        );
        loop.start();
        return () => loop.stop();
    }, [headerGlow]);

    const categoryCounts = useMemo(() => ({
        all: bookings.length,
        service: bookings.filter((b) => b.type === "service").length,
        product: bookings.filter((b) => b.type === "product").length,
        course: bookings.filter((b) => b.type === "course").length,
    }), [bookings]);

    const filteredBookings = useMemo(() => {
        return bookings.filter((booking) => {
            const categoryMatch = selectedCategory === "all" || booking.type === selectedCategory;
            const statusMatch = !service || booking.status.toLowerCase() === service.toLowerCase();
            return categoryMatch && statusMatch;
        });
    }, [bookings, selectedCategory, service]);

    const handleOpenItemDetails = (item) => {
        if (item.type === "service") {
            navigation.navigate("BookingOtp", {
                booking: {
                    ...item.rawData,
                    id: item.rawId,
                    serviceEnrollmentId: item.serviceEnrollmentId,
                    serviceName: item.serviceName || item.service,
                    service: item.serviceName || item.service,
                    packageName: item.packageName,
                    amount: item.amount,
                    paymentStatus: item.paymentStatus || "PAID",
                    startJobOtp: item.startJobOtp,
                    bookingDate: item.bookingDate || item.date,
                    date: item.bookingDate || item.date,
                    slotTime: item.slotTime || item.time,
                    time: item.slotTime || item.time,
                    address: item.address,
                    name: item.name,
                    mobile: item.mobile,
                    email: item.email,
                    status: item.rawStatus || "PENDING",
                },
            });
        }
    };

    /** Opens the booking screen with the same service and package, at today's price. */
    const bookServiceAgain = async ({ serviceId, packageId }) => {
        const [found, packages] = await Promise.all([getServiceById(serviceId), getServicePackages(serviceId)]);
        if (!found || found.active === false) {
            Alert.alert("Not available", "This service is not offered now. Please choose another one.");
            return;
        }
        const serviceDetail = mapServiceToUI(found);
        const selectedPackage = packages.find((p) => p.id === packageId && p.active !== false);
        if (selectedPackage) {
            navigation.navigate("ServiceBooking", { serviceDetail, selectedPackage });
            return;
        }
        navigation.navigate("ServiceDetail", { service: serviceDetail });
        Alert.alert("Choose a package", "The package you booked last time is not offered now. Please choose another one.");
    };

    const buyProductsAgain = async (items) => {
        const { added, missing, fewer } = await dispatch(buyAgain(items));
        const notes = [
            missing.length > 0 && `Not available now: ${missing.join(", ")}`,
            fewer.length > 0 && `Added only what is in stock: ${fewer.join(", ")}`,
        ].filter(Boolean);
        if (added > 0) navigation.navigate("Cart");
        if (notes.length > 0) Alert.alert(added > 0 ? "Check your cart" : "Not available", notes.join("\n"));
    };

    const handleAgain = async (item) => {
        if (againId) return;
        setAgainId(item.id);
        try {
            await (item.type === "service" ? bookServiceAgain(item.rawData) : buyProductsAgain(item.rawData.items));
        } catch (error) {
            Alert.alert("Please try again", errorText(error));
        } finally {
            setAgainId(null);
        }
    };

    const renderAgainButton = (item, style) => (
        <TouchableOpacity
            onPress={() => handleAgain(item)}
            disabled={againId != null}
            style={[styles.cancelBtn, styles.rescheduleBtn, style]}
            activeOpacity={0.8}
            hitSlop={6}
        >
            {againId === item.id
                ? <ActivityIndicator size="small" color={BRAND_GOLD_DARK} />
                : <Ionicons name="repeat" size={16} color={BRAND_GOLD_DARK} />}
            <Text style={[styles.cancelBtnText, { color: BRAND_GOLD_DARK }]}>
                {item.type === "service" ? "Book again" : "Buy again"}
            </Text>
        </TouchableOpacity>
    );

    const handleCancelled = (result) => {
        setCancelTarget(null);
        Alert.alert("Booking cancelled", result?.message || "Your booking has been cancelled.");
        loadAllBookings();
    };

    useEffect(() => {
        if (openFilter) {
            Animated.parallel([
                Animated.timing(fadeAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
                Animated.spring(scaleAnim, { toValue: 1, friction: 9, tension: 50, useNativeDriver: true }),
                Animated.spring(slideAnim, { toValue: 0, friction: 9, tension: 50, useNativeDriver: true }),
            ]).start();
        } else {
            Animated.parallel([
                Animated.timing(fadeAnim, { toValue: 0, duration: 180, useNativeDriver: true }),
                Animated.timing(scaleAnim, { toValue: 0.92, duration: 180, useNativeDriver: true }),
                Animated.timing(slideAnim, { toValue: 30, duration: 180, useNativeDriver: true }),
            ]).start();
        }
    }, [openFilter, fadeAnim, scaleAnim, slideAnim]);

    const handleApplyFilter = () => setOpenFilter(false);
    const handleCloseFilter = () => setOpenFilter(false);
    const handleResetFilter = () => {
        setService(null);
        setSelectedCategory("all");
    };

    const getStatusConfig = (status) => STATUS_COLORS[status] || STATUS_COLORS.Pending;
    const getCategoryBadgeStyle = (type) => CATEGORY_BADGES[type] || CATEGORY_BADGES.product;
    if (!loadingBookings && bookings.length === 0) {
        return (
            <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
                <View style={[styles.header, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
                    <TouchableOpacity
                        onPress={() => navigation.navigate("MainTabs", { screen: "Home" })}
                        style={[styles.backButton, { backgroundColor: colors.card }]}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="chevron-back" size={22} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>My Orders</Text>
                    <View style={{ width: 40 }} />
                </View>

                <ScrollView
                    contentContainerStyle={{ flexGrow: 1 }}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor={BRAND_GOLD}
                            colors={[BRAND_GOLD]}
                        />
                    }
                >
                    <View style={styles.emptyState}>
                        <View style={[styles.emptyIconOuter, { backgroundColor: isDark ? "rgba(234,179,8,0.08)" : "#FFFBEB" }]}>
                            <View style={[styles.emptyIconInner, { backgroundColor: isDark ? "rgba(234,179,8,0.15)" : BRAND_GOLD_SOFT }]}>
                                <Ionicons name="receipt-outline" size={48} color={BRAND_GOLD} />
                            </View>
                        </View>
                        <Text style={[styles.emptyTitle, { color: colors.text }]}>No Orders Yet</Text>
                        <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                            Your order history will appear here. Start exploring our services, products, and courses.
                        </Text>
                        <TouchableOpacity style={styles.emptyCta} onPress={() => navigation.navigate("Home")} activeOpacity={0.85}>
                            <Ionicons name="compass-outline" size={18} color="#FFF" />
                            <Text style={styles.emptyCtaText}>Explore Now</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
                <TouchableOpacity
                    onPress={() => navigation.navigate("MainTabs", { screen: "Home" })}
                    style={[styles.backButton, { backgroundColor: colors.card }]}
                    activeOpacity={0.7}
                >
                    <Ionicons name="chevron-back" size={22} color={colors.text} />
                </TouchableOpacity>

                <View style={styles.headerCenter}>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>My Orders</Text>
                    <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
                        {bookings.length} {bookings.length === 1 ? "order" : "orders"} total
                    </Text>
                </View>

                <TouchableOpacity
                    style={[styles.filterButton, { backgroundColor: colors.card }]}
                    onPress={() => setOpenFilter(true)}
                    activeOpacity={0.7}
                >
                    <Ionicons name="options-outline" size={22} color={colors.text} />
                    {(service || selectedCategory !== "all") && (
                        <View style={styles.filterBadge}>
                            <View style={styles.filterBadgeDot} />
                        </View>
                    )}
                </TouchableOpacity>
            </View>

            {/* ── CATEGORY PILLS ── */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryRow}
                style={styles.categoryScrollView}
            >
                {CATEGORIES.map((cat) => {
                    const active = selectedCategory === cat.key;
                    const count = categoryCounts[cat.key] ?? 0;
                    return (
                        <TouchableOpacity
                            key={cat.key}
                            onPress={() => setSelectedCategory(cat.key)}
                            activeOpacity={0.8}
                            style={[
                                styles.categoryChip,
                                {
                                    backgroundColor: active
                                        ? isDark ? "rgba(234,179,8,0.15)" : BRAND_GOLD
                                        : colors.card,
                                    borderColor: active ? BRAND_GOLD : colors.border,
                                    shadowColor: active ? BRAND_GOLD : "#000",
                                    shadowOpacity: active ? 0.25 : 0.04,
                                },
                            ]}
                        >
                            <Ionicons
                                name={cat.icon}
                                size={15}
                                color={active ? "#FFF" : colors.textSecondary}
                            />
                            <Text style={[styles.categoryChipText, { color: active ? "#FFF" : colors.text }]}>
                                {cat.label}
                            </Text>
                            <View
                                style={[
                                    styles.categoryCountPill,
                                    { backgroundColor: active ? "rgba(255,255,255,0.25)" : colors.background },
                                ]}
                            >
                                <Text style={[styles.categoryCountText, { color: active ? "#FFF" : colors.textSecondary }]}>
                                    {count}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>

            {/* ── STATS BAR ── */}
            <View style={[styles.statsBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
                {[
                    { label: "Total", value: filteredBookings.length, color: colors.text },
                    { label: "Confirmed", value: filteredBookings.filter((b) => b.status === "Confirmed").length, color: "#059669" },
                    { label: "Pending", value: filteredBookings.filter((b) => b.status === "Pending").length, color: "#D97706" },
                    { label: "Completed", value: filteredBookings.filter((b) => b.status === "Completed").length, color: BRAND_GOLD_DARK },
                ].map((stat, i) => (
                    <View key={stat.label} style={{ flexDirection: "row", flex: 1 }}>
                        {i > 0 && <View style={[styles.statDivider, { backgroundColor: colors.border }]} />}
                        <View style={styles.statItem}>
                            <Text style={[styles.statNumber, { color: stat.color }]}>{stat.value}</Text>
                            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{stat.label}</Text>
                        </View>
                    </View>
                ))}
            </View>

            {/* ── ACTIVE FILTER CHIP ── */}
            {(service || selectedCategory !== "all") && (
                <View style={[styles.activeFilterBar, { backgroundColor: isDark ? "rgba(234,179,8,0.1)" : BRAND_GOLD_GLOW }]}>
                    <View style={styles.activeFilterLeft}>
                        <Ionicons name="funnel" size={14} color={BRAND_GOLD_DARK} />
                        <Text style={[styles.activeFilterText, { color: BRAND_GOLD_DARK }]}>
                            {CATEGORIES.find((c) => c.key === selectedCategory)?.label || "All"}
                            {service ? ` · ${service}` : ""}
                        </Text>
                    </View>
                    <TouchableOpacity onPress={handleResetFilter} style={styles.clearFilterBtn}>
                        <Ionicons name="close" size={14} color={BRAND_GOLD_DARK} />
                        <Text style={styles.clearFilterText}>Clear</Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* ── LIST ── */}
            <View style={{ flex: 1 }}>
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor={BRAND_GOLD}
                            colors={[BRAND_GOLD]}
                        />
                    }
                >
                    {loadingBookings && (
                        <View style={styles.loadingContainer}>
                            <Text style={{ color: colors.textSecondary }}>Loading your orders...</Text>
                        </View>
                    )}

                    {filteredBookings.length > 0 ? (
                        filteredBookings.map((item) => {
                            const statusConfig = getStatusConfig(item.status);
                            const catBadge = getCategoryBadgeStyle(item.type);
                            const isServiceItem = item.type === "service";
                            const isCancelled = isServiceItem && String(item.rawStatus || "").toUpperCase() === "CANCELLED";
                            const isDone = isServiceItem &&
                                [item.rawStatus, item.pilotJobStatus].some((s) => String(s || "").toUpperCase() === "COMPLETED");
                            const isOver = isDone || (isServiceItem && CLOSED_BOOKING.includes(String(item.rawStatus || "").toUpperCase()));
                            const showCancel = canCancelService(item);
                            const isCancelledOrder = !isServiceItem && item.rawStatus === "CANCELLED";
                            const refundInfo = isCancelled || isCancelledOrder ? REFUND_INFO[item.refundStatus] : null;

                            const CardWrapper = isServiceItem ? TouchableOpacity : View;

                            return (
                                <CardWrapper
                                    key={item.id}
                                    {...(isServiceItem
                                        ? { activeOpacity: 0.88, onPress: () => handleOpenItemDetails(item) }
                                        : {})}
                                    style={[
                                        styles.bookingCard,
                                        { backgroundColor: colors.card, borderColor: colors.border },
                                        isServiceItem && styles.bookingCardService,
                                        isCancelled && styles.bookingCardCancelled,
                                    ]}
                                >
                                    {/* Service accent bar */}
                                    {isServiceItem && (
                                        <View style={[styles.serviceAccentBar, isCancelled && { backgroundColor: "#DC2626" }]} />
                                    )}

                                    {/* Image */}
                                    {item.serviceImage && (
                                        <Image
                                            source={typeof item.serviceImage === "string" ? { uri: item.serviceImage } : item.serviceImage}
                                            style={styles.serviceImage}
                                            resizeMode="cover"
                                        />
                                    )}

                                    {/* Status badge */}
                                    <View
                                        style={[
                                            styles.statusBadge,
                                            {
                                                backgroundColor: statusConfig.bg,
                                                borderColor: statusConfig.border,
                                            },
                                            !item.serviceImage && styles.statusBadgeInline,
                                        ]}
                                    >
                                        <Ionicons name={statusConfig.icon} size={12} color={statusConfig.color} />
                                        <Text style={[styles.statusText, { color: statusConfig.color }]}>
                                            {statusConfig.label}
                                        </Text>
                                    </View>

                                    <View style={styles.cardContent}>
                                        {/* Title + Category */}
                                        <View style={styles.titleRow}>
                                            <Text style={[styles.serviceName, { color: colors.text }]} numberOfLines={2}>
                                                {item.service}
                                            </Text>
                                            <View style={[styles.catBadge, { backgroundColor: catBadge.bg }]}>
                                                <Ionicons name={catBadge.icon} size={10} color={catBadge.color} />
                                                <Text style={[styles.catBadgeText, { color: catBadge.color }]}>
                                                    {catBadge.label}
                                                </Text>
                                            </View>
                                        </View>

                                        {item.packageName && (
                                            <View style={styles.packageRow}>
                                                <Ionicons name="layers-outline" size={14} color={BRAND_GOLD_DARK} />
                                                <Text style={[styles.packageText, { color: colors.textSecondary }]}>
                                                    {item.packageName}
                                                </Text>
                                            </View>
                                        )}

                                        {/* Completed: who did the job */}
                                        {isDone && !!item.assignedPilotName && (
                                            <View style={styles.packageRow}>
                                                <Ionicons name="person-circle-outline" size={16} color={BRAND_GOLD_DARK} />
                                                <Text style={[styles.packageText, { color: colors.text }]} numberOfLines={1}>
                                                    Service done by {item.assignedPilotName}
                                                </Text>
                                            </View>
                                        )}

                                        {/* OTP Banner – mudinja / cancel aana booking ku kaatta koodadhu */}
                                        {isServiceItem && item.startJobOtp && !isOver && (
                                            <View style={styles.otpBanner}>
                                                <View style={styles.otpBannerLeft}>
                                                    <View style={styles.otpIconCircle}>
                                                        <Ionicons name="lock-closed" size={13} color="#FFF" />
                                                    </View>
                                                    <Text style={styles.otpLabel}>Start Job OTP</Text>
                                                </View>
                                                <Text style={styles.otpCode}>{item.startJobOtp}</Text>
                                            </View>
                                        )}

                                        {/* Cancelled: reason + refund */}
                                        {(isCancelled || (isCancelledOrder && refundInfo)) && (
                                            <View style={[styles.cancelInfo, { backgroundColor: isDark ? "rgba(220,38,38,0.12)" : "#FEF2F2" }]}>
                                                {!!item.cancelReasonText && (
                                                    <Text style={[styles.cancelReason, { color: colors.textSecondary }]} numberOfLines={2}>
                                                        Reason: {item.cancelReasonText}
                                                    </Text>
                                                )}
                                                {refundInfo && (
                                                    <View style={styles.refundRow}>
                                                        <Ionicons name={refundInfo.icon} size={14} color={refundInfo.color} />
                                                        <Text style={[styles.refundText, { color: refundInfo.color }]}>
                                                            {Number(item.refundAmount) > 0 ? `${formatINR(item.refundAmount)} · ` : ""}
                                                            {refundInfo.text}
                                                        </Text>
                                                    </View>
                                                )}
                                            </View>
                                        )}

                                        {/* Contact info — compact grid */}
                                        <View style={styles.contactGrid}>
                                            <View style={styles.contactItem}>
                                                <Ionicons name="person-outline" size={14} color={colors.textSecondary} />
                                                <Text style={[styles.contactText, { color: colors.textSecondary }]} numberOfLines={1}>
                                                    {item.name}
                                                </Text>
                                            </View>
                                            <View style={styles.contactItem}>
                                                <Ionicons name="call-outline" size={14} color={colors.textSecondary} />
                                                <Text style={[styles.contactText, { color: colors.textSecondary }]} numberOfLines={1}>
                                                    {item.mobile}
                                                </Text>
                                            </View>
                                        </View>

                                        {/* Date/Amount footer */}
                                        <View style={[styles.footerRow, { backgroundColor: colors.background }]}>
                                            <View style={styles.footerItem}>
                                                <Ionicons name="calendar-outline" size={15} color={BRAND_GOLD} />
                                                <Text style={[styles.footerText, { color: colors.text }]}>{item.date}</Text>
                                            </View>
                                            <View style={[styles.footerDivider, { backgroundColor: colors.border }]} />
                                            <View style={styles.footerItem}>
                                                <Ionicons
                                                    name={item.type === "product" ? "cash-outline" : "time-outline"}
                                                    size={15}
                                                    color={BRAND_GOLD}
                                                />
                                                <Text style={[styles.footerText, { color: colors.text }]}>{item.time}</Text>
                                            </View>
                                        </View>

                                        {!isServiceItem &&
                                            ["Completed", "Cancelled"].includes(item.status) &&
                                            item.rawData?.items?.some((i) => i.productId != null) &&
                                            renderAgainButton(item, styles.buyAgainBtn)}

                                        {/* Service CTA */}
                                        {isServiceItem && (
                                            <View style={styles.serviceCta}>
                                                {showCancel && (
                                                    <TouchableOpacity
                                                        onPress={() => setRescheduleTarget(item)}
                                                        style={[styles.cancelBtn, styles.rescheduleBtn]}
                                                        activeOpacity={0.8}
                                                        hitSlop={6}
                                                    >
                                                        <Ionicons name="calendar-outline" size={15} color={BRAND_GOLD_DARK} />
                                                        <Text style={[styles.cancelBtnText, { color: BRAND_GOLD_DARK }]}>Reschedule</Text>
                                                    </TouchableOpacity>
                                                )}
                                                {showCancel ? (
                                                    <TouchableOpacity
                                                        onPress={() => setCancelTarget(item)}
                                                        style={styles.cancelBtn}
                                                        activeOpacity={0.8}
                                                        hitSlop={6}
                                                    >
                                                        <Ionicons name="close-circle-outline" size={15} color="#DC2626" />
                                                        <Text style={styles.cancelBtnText}>Cancel</Text>
                                                    </TouchableOpacity>
                                                ) : isOver && item.rawData?.serviceId ? (
                                                    renderAgainButton(item)
                                                ) : (
                                                    <View />
                                                )}
                                                <View style={styles.serviceCtaLeft}>
                                                    <Ionicons
                                                        name={isOver ? "document-text-outline" : "shield-checkmark-outline"}
                                                        size={14}
                                                        color={BRAND_GOLD_DARK}
                                                    />
                                                    <Text style={styles.serviceCtaText}>
                                                        {isDone && item.assignedPilotName ? "View pilot details" : isOver ? "View details" : "View OTP & track pilot"}
                                                    </Text>
                                                    <View style={styles.serviceCtaArrow}>
                                                        <Ionicons name="arrow-forward" size={14} color="#FFF" />
                                                    </View>
                                                </View>
                                            </View>
                                        )}
                                    </View>
                                </CardWrapper>
                            );
                        })
                    ) : (
                        !loadingBookings && (
                            <View style={styles.noResultsContainer}>
                                <View style={[styles.noResultsIcon, { backgroundColor: colors.card }]}>
                                    <Ionicons name="search-outline" size={40} color={colors.textSecondary} />
                                </View>
                                <Text style={[styles.noResultsTitle, { color: colors.text }]}>No matching orders</Text>
                                <Text style={[styles.noResultsSubtitle, { color: colors.textSecondary }]}>
                                    Try a different category or clear your filters
                                </Text>
                                <TouchableOpacity style={styles.clearFilterLarge} onPress={handleResetFilter} activeOpacity={0.85}>
                                    <Ionicons name="refresh-outline" size={16} color="#FFF" />
                                    <Text style={styles.clearFilterLargeText}>Show All</Text>
                                </TouchableOpacity>
                            </View>
                        )
                    )}
                    <View style={{ height: 30 }} />
                </ScrollView>

                {/* ── FILTER MODAL ── */}
                <Modal
                    visible={openFilter}
                    transparent
                    animationType="none"
                    onRequestClose={handleCloseFilter}
                    statusBarTranslucent
                >
                    <TouchableWithoutFeedback onPress={handleCloseFilter}>
                        <Animated.View style={[styles.modalOverlay, { opacity: fadeAnim }]}>
                            <TouchableWithoutFeedback>
                                <Animated.View
                                    style={[
                                        styles.modalContent,
                                        { backgroundColor: colors.card },
                                        { transform: [{ scale: scaleAnim }, { translateY: slideAnim }] },
                                    ]}
                                >
                                    {/* Drag handle */}
                                    <View style={[styles.dragHandle, { backgroundColor: colors.border }]} />

                                    <View style={styles.modalHeader}>
                                        <View>
                                            <Text style={[styles.modalTitle, { color: colors.text }]}>Filter Orders</Text>
                                            <Text style={[styles.modalSubtitle, { color: colors.textSecondary }]}>
                                                Narrow down by status
                                            </Text>
                                        </View>
                                        <TouchableOpacity
                                            onPress={handleCloseFilter}
                                            style={[styles.modalClose, { backgroundColor: colors.background }]}
                                            activeOpacity={0.7}
                                        >
                                            <Ionicons name="close" size={20} color={colors.textSecondary} />
                                        </TouchableOpacity>
                                    </View>

                                    {/* Status quick-select chips */}
                                    <View style={styles.statusChipGrid}>
                                        {statusOptions.map((opt) => {
                                            const active = service === opt.value;
                                            const cfg = STATUS_COLORS[opt.value];
                                            return (
                                                <TouchableOpacity
                                                    key={opt.value}
                                                    onPress={() => setService(active ? null : opt.value)}
                                                    activeOpacity={0.8}
                                                    style={[
                                                        styles.statusChip,
                                                        {
                                                            backgroundColor: active ? cfg.bg : colors.background,
                                                            borderColor: active ? cfg.border : colors.border,
                                                        },
                                                    ]}
                                                >
                                                    <Ionicons name={cfg.icon} size={14} color={active ? cfg.color : colors.textSecondary} />
                                                    <Text style={[styles.statusChipText, { color: active ? cfg.color : colors.text }]}>
                                                        {opt.label}
                                                    </Text>
                                                </TouchableOpacity>
                                            );
                                        })}
                                    </View>

                                    <View style={[styles.modalActions, { borderTopColor: colors.border }]}>
                                        <TouchableOpacity
                                            onPress={handleResetFilter}
                                            style={[styles.modalResetBtn, { backgroundColor: colors.background }]}
                                            activeOpacity={0.7}
                                        >
                                            <Ionicons name="refresh-outline" size={16} color={colors.textSecondary} />
                                            <Text style={[styles.modalResetText, { color: colors.textSecondary }]}>Reset</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity onPress={handleApplyFilter} style={styles.modalApplyBtn} activeOpacity={0.85}>
                                            <Ionicons name="checkmark" size={16} color="#FFF" />
                                            <Text style={styles.modalApplyText}>Apply Filters</Text>
                                        </TouchableOpacity>
                                    </View>
                                </Animated.View>
                            </TouchableWithoutFeedback>
                        </Animated.View>
                    </TouchableWithoutFeedback>
                </Modal>

                {/* ── CANCEL SHEET ── */}
                <CancelBookingSheet
                    visible={!!cancelTarget}
                    bookingId={cancelTarget?.rawId}
                    onClose={() => setCancelTarget(null)}
                    onCancelled={handleCancelled}
                    onReschedule={() => {
                        setRescheduleTarget(cancelTarget);
                        setCancelTarget(null);
                    }}
                />
                <RescheduleBookingSheet
                    visible={!!rescheduleTarget}
                    booking={rescheduleTarget}
                    onClose={() => {
                        setRescheduleTarget(null);
                        loadAllBookings(false);
                    }}
                    onRescheduled={(result) => {
                        setRescheduleTarget(null);
                        Alert.alert("Date changed", result?.message || "Your booking date has been changed.");
                        loadAllBookings(false);
                    }}
                />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },

    // Header
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 14,
        justifyContent: "center",
        alignItems: "center",
    },
    headerCenter: { alignItems: "center", flex: 1 },
    headerTitle: { fontSize: 17, fontWeight: "800", letterSpacing: -0.3 },
    headerSubtitle: { fontSize: 11, fontWeight: "500", marginTop: 1 },
    filterButton: {
        width: 40,
        height: 40,
        borderRadius: 14,
        justifyContent: "center",
        alignItems: "center",
    },
    filterBadge: {
        position: "absolute",
        top: 6,
        right: 6,
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: "#FFF",
        justifyContent: "center",
        alignItems: "center",
    },
    filterBadgeDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: BRAND_GOLD,
    },
    categoryScrollView: {
        maxHeight: 60,
        flexGrow: 0,
        marginTop: 10,
    },
    categoryRow: {
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 4,
        gap: 8,
    },
    categoryChip: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        height: 40,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 999,
        borderWidth: 1,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 6,
        elevation: 2,
    },
    categoryChipText: { fontSize: 12.5, fontWeight: "700", letterSpacing: 0.2 },
    categoryCountPill: {
        paddingHorizontal: 6,
        paddingVertical: 1,
        borderRadius: 999,
        minWidth: 18,
        alignItems: "center",
    },
    categoryCountText: { fontSize: 10.5, fontWeight: "800" },

    // Stats
    statsBar: {
        flexDirection: "row",
        marginHorizontal: 16,
        marginTop: 10,
        borderRadius: 16,
        paddingVertical: 14,
        borderWidth: 1,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.04,
        shadowRadius: 12,
        elevation: 2,
    },
    statItem: { flex: 1, alignItems: "center" },
    statNumber: { fontSize: 19, fontWeight: "800", letterSpacing: -0.5 },
    statLabel: { fontSize: 10.5, fontWeight: "600", marginTop: 2, letterSpacing: 0.2 },
    statDivider: { width: 1, marginVertical: 4 },

    // Active filter
    activeFilterBar: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginHorizontal: 16,
        marginTop: 10,
        paddingHorizontal: 14,
        paddingVertical: 9,
        borderRadius: 12,
    },
    activeFilterLeft: { flexDirection: "row", alignItems: "center", gap: 6 },
    activeFilterText: { fontSize: 12.5, fontWeight: "700" },
    clearFilterBtn: { flexDirection: "row", alignItems: "center", gap: 3 },
    clearFilterText: { fontSize: 12, fontWeight: "700", color: BRAND_GOLD_DARK },

    // Scroll / list
    scrollContent: { paddingHorizontal: 16, paddingTop: 14 },
    loadingContainer: { alignItems: "center", paddingVertical: 30 },

    bookingCard: {
        borderRadius: 18,
        marginBottom: 14,
        overflow: "hidden",
        borderWidth: 1,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 14,
        elevation: 3,
    },
    bookingCardService: {
        shadowOpacity: 0.1,
        shadowColor: BRAND_GOLD,
    },
    bookingCardCancelled: {
        shadowOpacity: 0.04,
        shadowColor: "#000",
    },
    serviceAccentBar: {
        position: "absolute",
        left: 0,
        top: 0,
        bottom: 0,
        width: 4,
        backgroundColor: BRAND_GOLD,
        zIndex: 2,
    },
    serviceImage: { width: "100%", height: 170, backgroundColor: "#F3F4F6" },

    statusBadge: {
        position: "absolute",
        top: 12,
        right: 12,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 999,
        gap: 4,
        borderWidth: 1,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 2,
    },
    statusBadgeInline: {
        position: "relative",
        top: 0,
        right: 0,
        alignSelf: "flex-end",
        marginTop: 12,
        marginRight: 14,
        marginBottom: 0,
    },
    statusText: { fontSize: 11, fontWeight: "700", letterSpacing: 0.2 },

    cardContent: { padding: 14 },

    titleRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 8,
        marginBottom: 6,
    },
    serviceName: { fontSize: 16.5, fontWeight: "800", flex: 1, letterSpacing: -0.3, lineHeight: 21 },
    catBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 3,
        paddingHorizontal: 7,
        paddingVertical: 3,
        borderRadius: 6,
    },
    catBadgeText: { fontSize: 9, fontWeight: "800", letterSpacing: 0.5 },

    packageRow: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 8 },
    packageText: { fontSize: 12, fontWeight: "600" },

    otpBanner: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: BRAND_GOLD_SOFT,
        borderWidth: 1,
        borderColor: BRAND_GOLD,
        borderRadius: 12,
        paddingLeft: 6,
        paddingRight: 12,
        paddingVertical: 6,
        marginBottom: 10,
    },
    otpBannerLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
    otpIconCircle: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: BRAND_GOLD_DARK,
        justifyContent: "center",
        alignItems: "center",
    },
    otpLabel: { fontSize: 12, fontWeight: "700", color: BRAND_GOLD_DARK },
    otpCode: {
        fontSize: 16,
        fontWeight: "900",
        color: "#713F12",
        letterSpacing: 3,
        fontVariant: ["tabular-nums"],
    },

    // Cancelled info
    cancelInfo: { borderRadius: 12, padding: 10, marginBottom: 10, gap: 6 },
    cancelReason: { fontSize: 12.5, lineHeight: 17 },
    refundRow: { flexDirection: "row", alignItems: "center", gap: 6 },
    refundText: { fontSize: 12.5, fontWeight: "700", flex: 1 },

    contactGrid: { flexDirection: "row", gap: 14, marginBottom: 10 },
    contactItem: { flexDirection: "row", alignItems: "center", gap: 5, flex: 1 },
    contactText: { fontSize: 12.5, fontWeight: "500", flex: 1 },

    footerRow: {
        flexDirection: "row",
        alignItems: "center",
        borderRadius: 12,
        paddingVertical: 9,
        paddingHorizontal: 12,
        marginBottom: 6,
    },
    footerItem: { flexDirection: "row", alignItems: "center", flex: 1, gap: 6 },
    footerDivider: { width: 1, height: 18, marginHorizontal: 10 },
    footerText: { fontSize: 12.5, fontWeight: "600", flexShrink: 1 },

    serviceCta: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
        alignItems: "center",
        justifyContent: "space-between",
        marginTop: 6,
        paddingTop: 10,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: "#E5E7EB",
    },
    serviceCtaLeft: { flexDirection: "row", alignItems: "center", gap: 6 },
    serviceCtaText: { fontSize: 12, fontWeight: "700", color: BRAND_GOLD_DARK },
    serviceCtaArrow: {
        width: 26,
        height: 26,
        borderRadius: 13,
        backgroundColor: BRAND_GOLD,
        justifyContent: "center",
        alignItems: "center",
    },
    cancelBtn: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: "#FECACA",
        backgroundColor: "#FEF2F2",
    },
    buyAgainBtn: { alignSelf: "flex-start", marginTop: 10 },
    rescheduleBtn: { borderColor: "#FDE68A", backgroundColor: BRAND_GOLD_SOFT },
    cancelBtnText: { fontSize: 12, fontWeight: "700", color: "#DC2626" },

    // Empty state
    emptyState: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 40 },
    emptyIconOuter: {
        width: 140,
        height: 140,
        borderRadius: 70,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 24,
    },
    emptyIconInner: {
        width: 100,
        height: 100,
        borderRadius: 50,
        justifyContent: "center",
        alignItems: "center",
    },
    emptyTitle: { fontSize: 21, fontWeight: "800", marginBottom: 10, letterSpacing: -0.4 },
    emptySubtitle: { fontSize: 14, textAlign: "center", lineHeight: 21, marginBottom: 28 },
    emptyCta: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: BRAND_GOLD,
        paddingHorizontal: 24,
        paddingVertical: 13,
        borderRadius: 14,
        shadowColor: BRAND_GOLD,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.35,
        shadowRadius: 12,
        elevation: 6,
    },
    emptyCtaText: { color: "#FFF", fontWeight: "800", fontSize: 14, letterSpacing: 0.2 },

    // Modal
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.55)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    modalContent: {
        width: "100%",
        maxWidth: 420,
        borderRadius: 26,
        padding: 22,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 16 },
        shadowOpacity: 0.3,
        shadowRadius: 28,
        elevation: 28,
    },
    dragHandle: {
        width: 40,
        height: 4,
        borderRadius: 2,
        alignSelf: "center",
        marginBottom: 16,
    },
    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 18,
    },
    modalTitle: { fontSize: 19, fontWeight: "800", letterSpacing: -0.4 },
    modalSubtitle: { fontSize: 12, fontWeight: "500", marginTop: 2 },
    modalClose: {
        width: 34,
        height: 34,
        borderRadius: 12,
        justifyContent: "center",
        alignItems: "center",
    },
    statusChipGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
        marginBottom: 20,
    },
    statusChip: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 12,
        borderWidth: 1.5,
    },
    statusChipText: { fontSize: 13, fontWeight: "700" },
    modalActions: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        borderTopWidth: StyleSheet.hairlineWidth,
        paddingTop: 18,
        gap: 12,
    },
    modalResetBtn: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 16,
        paddingVertical: 11,
        borderRadius: 12,
    },
    modalResetText: { fontSize: 13, fontWeight: "600" },
    modalApplyBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        paddingVertical: 12,
        paddingHorizontal: 22,
        borderRadius: 12,
        backgroundColor: BRAND_GOLD,
        flex: 1,
        shadowColor: BRAND_GOLD,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 10,
        elevation: 4,
    },
    modalApplyText: { color: "#FFF", fontSize: 14, fontWeight: "800", letterSpacing: 0.2 },

    // No results
    noResultsContainer: { alignItems: "center", justifyContent: "center", paddingVertical: 60, paddingHorizontal: 20 },
    noResultsIcon: {
        width: 90,
        height: 90,
        borderRadius: 45,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 16,
    },
    noResultsTitle: { fontSize: 17, fontWeight: "700", marginBottom: 6 },
    noResultsSubtitle: { fontSize: 13, textAlign: "center", marginBottom: 20, lineHeight: 19 },
    clearFilterLarge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        backgroundColor: BRAND_GOLD,
        paddingHorizontal: 22,
        paddingVertical: 12,
        borderRadius: 12,
        shadowColor: BRAND_GOLD,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    clearFilterLargeText: { color: "#FFF", fontWeight: "800", fontSize: 13 },
});