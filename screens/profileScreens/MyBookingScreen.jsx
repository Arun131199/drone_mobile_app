import { Ionicons } from "@expo/vector-icons";
import { Image, ScrollView, Text, TouchableOpacity, View, StyleSheet, Dimensions, Modal, TouchableWithoutFeedback, Animated, Platform, StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import CustomDropdown from "../../components/customInputs/CustomDropdown";
import { useState, useRef, useEffect, useCallback } from "react";
import { getUserOrders } from "../../service/productApi";
import { getMyServiceBookings } from "../../service/serviceEnrollmentApi";
import { useTheme } from "../../contexts/ThemeContext";

const { width } = Dimensions.get('window');

export default function MyBookingsScreen() {
    const currentUser = useSelector((state) => state.auth.user);
    const [bookings, setBookings] = useState([]);
    const [loadingBookings, setLoadingBookings] = useState(true);
    const navigation = useNavigation();
    const [openFilter, setOpenFilter] = useState(false);
    const [service, setService] = useState(null);
    const { isDark, colors } = useTheme();

    // Animation values
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.95)).current;
    const slideAnim = useRef(new Animated.Value(50)).current;

    const services = [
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
        if (["REJECTED", "DROPPED"].includes(status)) return "Cancelled";
        if (["PENDING", "UNDER_REVIEW", "PAYMENT_PENDING"].includes(status)) return "Pending";
        return "Confirmed";
    };

    const loadAllBookings = useCallback(async () => {
        if (!currentUser?.id) {
            setLoadingBookings(false);
            return;
        }

        setLoadingBookings(true);
        try {
            const [orders, serviceBookings] = await Promise.all([
                getUserOrders(currentUser.id).catch(() => []),
                currentUser.email ? getMyServiceBookings(currentUser.email).catch(() => []) : Promise.resolve([]),
            ]);

            const mappedOrders = orders.map((o) => ({
                id: `product-${o.id}`,
                type: "product",
                status: mapOrderStatus(o.orderStatus),
                serviceImage: o.items?.[0]?.productImage || null,
                service: o.items?.map((i) => i.productName).join(", ") || "Product Order",
                name: o.customerName,
                mobile: o.customerMobile,
                email: o.customerEmail,
                date: o.orderedAt ? new Date(o.orderedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "-",
                time: `₹${o.totalAmount}`,
                sortDate: o.orderedAt,
            }));

            const mappedServices = serviceBookings.map((s) => ({
                id: `service-${s.id}`,
                type: "service",
                status: mapServiceStatus(s.status),
                serviceImage: null,
                service: s.serviceName,
                name: s.fullName,
                mobile: s.mobileNumber,
                email: s.email,
                date: s.bookingDate,
                time: s.slotTime,
                sortDate: s.createdAt,
            }));

            const combined = [...mappedOrders, ...mappedServices].sort(
                (a, b) => new Date(b.sortDate || 0) - new Date(a.sortDate || 0)
            );

            setBookings(combined);
        } catch {
        } finally {
            setLoadingBookings(false);
        }
    }, [currentUser?.id, currentUser?.email]);

    useEffect(() => {
        loadAllBookings();
    }, [loadAllBookings]);

    const filteredBookings = bookings.filter((booking) => {
        if (!service) return true;
        return booking.status.toLowerCase() === service.toLowerCase();
    });

    // Animation effects
    useEffect(() => {
        if (openFilter) {
            if (Platform.OS === 'android') {
                StatusBar.setBackgroundColor('rgba(0,0,0,0.4)');
            }

            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 250,
                    useNativeDriver: true,
                }),
                Animated.spring(scaleAnim, {
                    toValue: 1,
                    friction: 8,
                    tension: 40,
                    useNativeDriver: true,
                }),
                Animated.spring(slideAnim, {
                    toValue: 0,
                    friction: 8,
                    tension: 40,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 0,
                    duration: 200,
                    useNativeDriver: true,
                }),
                Animated.timing(scaleAnim, {
                    toValue: 0.95,
                    duration: 200,
                    useNativeDriver: true,
                }),
                Animated.timing(slideAnim, {
                    toValue: 50,
                    duration: 200,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [openFilter]);

    const handleApplyFilter = () => {
        setOpenFilter(false);
    };

    const handleCloseFilter = () => {
        setOpenFilter(false);
    };

    const handleResetFilter = () => {
        setService(null);
    };

    const getStatusConfig = (status) => {
        const statusMap = {
            'Confirmed': {
                color: '#10B981',
                bg: '#D1FAE5',
                icon: 'checkmark-circle',
                label: 'Confirmed'
            },
            'Pending': {
                color: '#F59E0B',
                bg: '#FEF3C7',
                icon: 'time-outline',
                label: 'Pending'
            },
            'Completed': {
                color: '#eab308',
                bg: '#DBEAFE',
                icon: 'checkmark-done-circle',
                label: 'Completed'
            },
            'Cancelled': {
                color: '#EF4444',
                bg: '#FEE2E2',
                icon: 'close-circle',
                label: 'Cancelled'
            }
        };
        return statusMap[status] || statusMap['Pending'];
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
            });
        } catch {
            return dateString;
        }
    };

    if (!loadingBookings && bookings.length === 0) {
        return (
            <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
                <View style={[styles.header, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        style={[styles.backButton, { backgroundColor: colors.card }]}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="chevron-back" size={24} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>My Orders</Text>
                    <View style={styles.headerRight} />
                </View>

                <View style={styles.emptyState}>
                    <View style={[styles.emptyIconContainer, { backgroundColor: isDark ? 'rgba(234,179,8,0.15)' : '#EEF2FF' }]}>
                        <Ionicons name="calendar-outline" size={64} color="#eab308" />
                    </View>
                    <Text style={[styles.emptyTitle, { color: colors.text }]}>No orders Yet</Text>
                    <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                        You haven't made any orders yet. Start exploring services or Products and Place Your Order!
                    </Text>
                </View>
            </SafeAreaView>
        );
    }
    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={[styles.backButton, { backgroundColor: colors.card }]}
                    activeOpacity={0.7}
                >
                    <Ionicons name="chevron-back" size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>My Orders</Text>
                <TouchableOpacity
                    style={[styles.filterButton, { backgroundColor: colors.card }]}
                    onPress={() => setOpenFilter(true)}
                    activeOpacity={0.7}
                >
                    <Ionicons name="options-outline" size={24} color={colors.text} />
                    {service && (
                        <View style={styles.filterBadge} />
                    )}
                </TouchableOpacity>
            </View>

            {/* Stats Summary */}
            <View style={[styles.statsContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.statItem}>
                    <Text style={[styles.statNumber, { color: colors.text }]}>{bookings.length}</Text>
                    <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Total</Text>
                </View>
                <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                <View style={styles.statItem}>
                    <Text style={[styles.statNumber, { color: '#10B981' }]}>
                        {bookings.filter(b => b.status === 'Confirmed').length}
                    </Text>
                    <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Confirmed</Text>
                </View>
                <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                <View style={styles.statItem}>
                    <Text style={[styles.statNumber, { color: '#F59E0B' }]}>
                        {bookings.filter(b => b.status === 'Pending').length}
                    </Text>
                    <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Pending</Text>
                </View>
                <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                <View style={styles.statItem}>
                    <Text style={[styles.statNumber, { color: '#eab308' }]}>
                        {bookings.filter(b => b.status === 'Completed').length}
                    </Text>
                    <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Completed</Text>
                </View>
            </View>

            {/* Active Filter Indicator */}
            {service && (
                <View style={[styles.activeFilterContainer, { backgroundColor: colors.card }]}>
                    <Text style={[styles.activeFilterText, { color: colors.textSecondary }]}>
                        Filtered by: <Text style={styles.activeFilterValue}>
                            {services.find(s => s.value === service)?.label || service}
                        </Text>
                    </Text>
                    <TouchableOpacity onPress={handleResetFilter} style={styles.clearFilterButton}>
                        <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
                        <Text style={[styles.clearFilterText, { color: colors.textSecondary }]}>Clear</Text>
                    </TouchableOpacity>
                </View>
            )}

            <View style={{ flex: 1 }}>
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    {loadingBookings && (
                        <Text style={{ textAlign: 'center', color: colors.textSecondary, marginVertical: 20 }}>Loading your orders...</Text>
                    )}

                    {filteredBookings.length > 0 ? (
                        filteredBookings.map((item) => {
                            const statusConfig = getStatusConfig(item.status);
                            return (
                                <View key={item.id} style={[styles.bookingCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                                    {/* Service Image */}
                                    {item.serviceImage && (
                                        <Image
                                            source={typeof item.serviceImage === "string" ? { uri: item.serviceImage } : item.serviceImage}
                                            style={styles.serviceImage}
                                            resizeMode="cover"
                                        />
                                    )}

                                    {/* Status Badge */}
                                    {/* Status Badge */}
                                    <View style={[
                                        styles.statusBadge,
                                        { backgroundColor: statusConfig.bg },
                                        !item.serviceImage && styles.statusBadgeInline
                                    ]}>
                                        <Ionicons name={statusConfig.icon} size={14} color={statusConfig.color} />
                                        <Text style={[styles.statusText, { color: statusConfig.color }]}>
                                            {statusConfig.label}
                                        </Text>
                                    </View>

                                    <View style={styles.cardContent}>
                                        {/* Service Name + Type Badge */}
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 }}>
                                            <Text style={[styles.serviceName, { marginBottom: 0, color: colors.text }]}>{item.service}</Text>
                                            <View style={{ backgroundColor: item.type === 'product' ? '#DBEAFE' : '#FEF3C7', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 }}>
                                                <Text style={{ fontSize: 10, fontWeight: '700', color: item.type === 'product' ? '#1D4ED8' : '#B45309' }}>
                                                    {item.type === 'product' ? 'PRODUCT' : 'SERVICE'}
                                                </Text>
                                            </View>
                                        </View>

                                        <View style={styles.infoRow}>
                                            <Ionicons name="person-outline" size={16} color={colors.textSecondary} />
                                            <Text style={[styles.infoText, { color: colors.textSecondary }]}>{item.name}</Text>
                                        </View>

                                        <View style={styles.infoRow}>
                                            <Ionicons name="call-outline" size={16} color={colors.textSecondary} />
                                            <Text style={[styles.infoText, { color: colors.textSecondary }]}>{item.mobile}</Text>
                                        </View>

                                        <View style={styles.infoRow}>
                                            <Ionicons name="mail-outline" size={16} color={colors.textSecondary} />
                                            <Text style={[styles.infoText, { color: colors.textSecondary }]}>{item.email}</Text>
                                        </View>

                                        {/* Date & Time */}
                                        <View style={[styles.dateTimeContainer, { backgroundColor: colors.background }]}>
                                            <View style={styles.dateTimeItem}>
                                                <Ionicons name="calendar-outline" size={18} color="#eab308" />
                                                <Text style={[styles.dateTimeText, { color: colors.text }]}>
                                                    {item.date}
                                                </Text>
                                            </View>
                                            <View style={[styles.dateTimeDivider, { backgroundColor: colors.border }]} />
                                            <View style={styles.dateTimeItem}>
                                                <Ionicons name={item.type === 'product' ? 'cash-outline' : 'time-outline'} size={18} color="#eab308" />
                                                <Text style={[styles.dateTimeText, { color: colors.text }]}>{item.time}</Text>
                                            </View>
                                        </View>
                                    </View>
                                </View>
                            );
                        })
                    ) : (
                        !loadingBookings && (
                            <View style={styles.noResultsContainer}>
                                <Ionicons name="search-outline" size={64} color={colors.textSecondary} />
                                <Text style={[styles.noResultsTitle, { color: colors.text }]}>No matching orders</Text>
                                <Text style={[styles.noResultsSubtitle, { color: colors.textSecondary }]}>
                                    Try adjusting your filter criteria
                                </Text>
                                <TouchableOpacity
                                    style={styles.clearFilterButtonLarge}
                                    onPress={handleResetFilter}
                                >
                                    <Text style={styles.clearFilterButtonText}>Clear Filters</Text>
                                </TouchableOpacity>
                            </View>
                        )
                    )}

                    <View style={{ height: 20 }} />
                </ScrollView>

                {/* Enhanced Filter Modal */}
                <Modal
                    visible={openFilter}
                    transparent
                    animationType="none"
                    onRequestClose={handleCloseFilter}
                    statusBarTranslucent
                >
                    <TouchableWithoutFeedback onPress={handleCloseFilter}>
                        <Animated.View
                            style={[
                                styles.modalOverlay,
                                {
                                    opacity: fadeAnim,
                                }
                            ]}
                        >
                            <TouchableWithoutFeedback>
                                <Animated.View
                                    style={[
                                        styles.modalContent,
                                        { backgroundColor: colors.card },
                                        {
                                            transform: [
                                                { scale: scaleAnim },
                                                { translateY: slideAnim }
                                            ]
                                        }
                                    ]}
                                >
                                    {/* Modal Header */}
                                    <View style={styles.modalHeader}>
                                        <Text style={[styles.modalTitle, { color: colors.text }]}>Filter Orders</Text>
                                        <TouchableOpacity
                                            onPress={handleCloseFilter}
                                            style={[styles.modalCloseButton, { backgroundColor: colors.background }]}
                                            activeOpacity={0.7}
                                        >
                                            <Ionicons name="close" size={24} color={colors.textSecondary} />
                                        </TouchableOpacity>
                                    </View>

                                    {/* Divider */}
                                    <View style={[styles.modalDivider, { backgroundColor: colors.border }]} />

                                    {/* Dropdown Section */}
                                    <View style={styles.modalDropdownSection}>
                                        <Text style={[styles.modalDropdownLabel, { color: colors.text }]}>
                                            Select Status
                                        </Text>
                                        <CustomDropdown
                                            data={services}
                                            value={service}
                                            onSelect={setService}
                                            placeholder="All Orders"
                                            containerStyle={[styles.customDropdownContainer, { backgroundColor: colors.background, borderColor: colors.border }]}
                                            textStyle={[styles.customDropdownText, { color: colors.text }]}
                                            placeholderStyle={[styles.customDropdownPlaceholder, { color: colors.textSecondary }]}
                                            dropdownStyle={[styles.customDropdownList, { backgroundColor: colors.card, borderColor: colors.border }]}
                                        />
                                    </View>

                                    {/* Selected Filter Display */}
                                    {service && (
                                        <View style={styles.selectedFilterContainer}>
                                            <Ionicons name="checkmark-circle" size={18} color="#10B981" />
                                            <Text style={[styles.selectedFilterText, { color: colors.textSecondary }]}>
                                                Filtering by: <Text style={styles.selectedFilterValue}>
                                                    {services.find(s => s.value === service)?.label}
                                                </Text>
                                            </Text>
                                        </View>
                                    )}

                                    {/* Action Buttons */}
                                    <View style={[styles.modalActions, { borderTopColor: colors.border }]}>
                                        <TouchableOpacity
                                            onPress={handleResetFilter}
                                            style={[styles.modalResetButton, { backgroundColor: colors.background }]}
                                            activeOpacity={0.7}
                                        >
                                            <Ionicons name="refresh-outline" size={18} color={colors.textSecondary} />
                                            <Text style={[styles.modalResetButtonText, { color: colors.textSecondary }]}>Reset</Text>
                                        </TouchableOpacity>

                                        <View style={styles.modalActionButtons}>
                                            <TouchableOpacity
                                                onPress={handleApplyFilter}
                                                style={styles.modalApplyButton}
                                                activeOpacity={0.7}
                                            >
                                                <Ionicons name="checkmark" size={18} color="#FFF" />
                                                <Text style={styles.modalApplyButtonText}>Apply</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                </Animated.View>
                            </TouchableWithoutFeedback>
                        </Animated.View>
                    </TouchableWithoutFeedback>
                </Modal>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FE',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F5',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F8F9FE',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1A1A2E',
    },
    headerRight: {
        width: 40,
    },
    filterButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F8F9FE',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    filterBadge: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#eab308',
    },
    activeFilterContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#EEF2FF',
        marginHorizontal: 20,
        marginTop: 12,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 10,
    },
    activeFilterText: {
        fontSize: 14,
        color: '#4B5563',
    },
    activeFilterValue: {
        fontWeight: '600',
        color: '#eab308',
    },
    clearFilterButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    clearFilterText: {
        fontSize: 13,
        color: '#6B7280',
        fontWeight: '500',
    },
    statsContainer: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        marginHorizontal: 20,
        marginTop: 16,
        borderRadius: 12,
        paddingVertical: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    statusBadgeInline: {
        position: 'relative',
        top: 0,
        right: 0,
        alignSelf: 'flex-end',
        margin: 12,
        marginBottom: 0,
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statNumber: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1A1A2E',
    },
    statLabel: {
        fontSize: 12,
        color: '#6B7280',
        marginTop: 2,
    },
    statDivider: {
        width: 1,
        backgroundColor: '#F0F0F5',
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 16,
    },
    bookingCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        marginBottom: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 10,
        elevation: 3,
    },
    serviceImage: {
        width: '100%',
        height: 180,
        backgroundColor: '#F3F4F6',
    },
    statusBadge: {
        position: 'absolute',
        top: 12,
        right: 12,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
        marginLeft: 4,
    },
    cardContent: {
        padding: 16,
    },
    serviceName: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1A1A2E',
        marginBottom: 12,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
        gap: 10,
    },
    infoText: {
        fontSize: 14,
        color: '#4A4A6A',
        flex: 1,
    },
    dateTimeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8F9FE',
        borderRadius: 10,
        paddingVertical: 10,
        paddingHorizontal: 14,
        marginVertical: 12,
    },
    dateTimeItem: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        gap: 8,
    },
    dateTimeDivider: {
        width: 1,
        height: 24,
        backgroundColor: '#E5E7EB',
        marginHorizontal: 12,
    },
    dateTimeText: {
        fontSize: 13,
        color: '#1A1A2E',
        fontWeight: '500',
        flexShrink: 1,
    },
    actionContainer: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 4,
    },
    actionButton: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 6,
    },
    cancelButton: {
        backgroundColor: '#FEE2E2',
        flex: 0.5,
    },
    cancelButtonText: {
        color: '#EF4444',
        fontWeight: '600',
        fontSize: 14,
    },
    detailButton: {
        backgroundColor: '#EEF2FF',
        flex: 1,
    },
    detailButtonText: {
        color: '#eab308',
        fontWeight: '600',
        fontSize: 14,
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
        paddingVertical: 60,
    },
    emptyIconContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#EEF2FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    emptyTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: '#1A1A2E',
        marginBottom: 8,
    },
    emptySubtitle: {
        fontSize: 15,
        color: '#6B7280',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 30,
    },
    exploreButton: {
        width: '100%',
        height: 52,
        borderRadius: 26,
        overflow: 'hidden',
    },
    exploreButtonGradient: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    exploreButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
        letterSpacing: 0.5,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        width: '100%',
        maxWidth: 400,
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 10,
        },
        shadowOpacity: 0.25,
        shadowRadius: 20,
        elevation: 24,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1F2937',
        letterSpacing: 0.3,
    },
    modalCloseButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalDivider: {
        height: 1,
        backgroundColor: '#E5E7EB',
        marginBottom: 20,
    },
    modalDropdownSection: {
        marginBottom: 16,
    },
    modalDropdownLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: '#4B5563',
        marginBottom: 8,
    },
    customDropdownContainer: {
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    customDropdownText: {
        color: '#1F2937',
        fontSize: 15,
        fontWeight: '500',
    },
    customDropdownPlaceholder: {
        color: '#9CA3AF',
        fontSize: 15,
    },
    customDropdownList: {
        marginTop: 4,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        backgroundColor: '#FFFFFF',
        maxHeight: 200,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 8,
    },
    selectedFilterContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F0FDF4',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        marginBottom: 20,
        gap: 8,
    },
    selectedFilterText: {
        fontSize: 14,
        color: '#065F46',
    },
    selectedFilterValue: {
        fontWeight: '600',
    },
    modalActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6',
        paddingTop: 20,
    },
    modalResetButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        backgroundColor: '#F3F4F6',
    },
    modalResetButtonText: {
        color: '#6B7280',
        fontSize: 14,
        fontWeight: '500',
    },
    modalActionButtons: {
        flexDirection: 'row',
        gap: 10,
    },
    modalApplyButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 10,
        paddingHorizontal: 24,
        borderRadius: 12,
        backgroundColor: '#eab308',
        shadowColor: '#eab308',
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    modalApplyButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600',
    },
    noResultsContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        paddingHorizontal: 20,
    },
    noResultsTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1F2937',
        marginTop: 16,
        marginBottom: 8,
    },
    noResultsSubtitle: {
        fontSize: 14,
        color: '#6B7280',
        textAlign: 'center',
        marginBottom: 20,
    },
    clearFilterButtonLarge: {
        backgroundColor: '#eab308',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 12,
    },
    clearFilterButtonText: {
        color: '#FFFFFF',
        fontWeight: '600',
        fontSize: 14,
    },
});
