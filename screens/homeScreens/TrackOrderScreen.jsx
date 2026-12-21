import { Ionicons } from "@expo/vector-icons";
import React, { useState, useEffect, useRef } from "react";
import {
    ScrollView, Text, View, StyleSheet, Animated, Dimensions, StatusBar, Platform, TextInput, FlatList, Image, Alert } from "react-native";
import {
    TrackedTouchableOpacity as TouchableOpacity,
    TrackedModal as Modal,
    trackAction,
} from "../../components/TrackedTouchable";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from "@react-navigation/native";

import { useSelector } from "react-redux";
import { getUserOrders } from "../../service/productApi";
import { useTheme } from "../../contexts/ThemeContext";

import { cancelOrder } from "../../service/productApi";
import RefundStatusCard from "../../components/RefundStatusCard";
import ReplacementRequestModal from "../../components/ReplacementRequestModal";
import ShipmentCard from "../../components/ShipmentCard";

const { width } = Dimensions.get('window');
;

export default function TrackOrdersScreen() {
    const [orderId, setOrderId] = useState("");
    const { isDark, colors } = useTheme();
    const [trackingResult, setTrackingResult] = useState(null);
    const [isTracking, setIsTracking] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const cardScale = useRef(new Animated.Value(1)).current;
    const navigation = useNavigation()
    const [replacementModalVisible, setReplacementModalVisible] = useState(false);
    const [cancelling, setCancelling] = useState(false);

    const currentUser = useSelector((state) => state.auth.user);
    const [productOrders, setProductOrders] = useState([]);
    const [ordersLoading, setOrdersLoading] = useState(true);

    const TRACKING_STEPS = [
        { key: "ORDER_PLACED", status: "Order Placed", icon: "cart" },
        { key: "PAYMENT_CONFIRMED", status: "Order Confirmed", icon: "checkmark-circle" },
        { key: "PROCESSING", status: "Processing", icon: "construct" },
        { key: "SHIPPED", status: "Shipped", icon: "airplane" },
        { key: "OUT_FOR_DELIVERY", status: "Out for Delivery", icon: "bicycle" },
        { key: "DELIVERED", status: "Delivered", icon: "home" },
    ];

    const statusToProgress = {
        PENDING: 10, CONFIRMED: 20, PROCESSING: 40, SHIPPED: 60,
        OUT_FOR_DELIVERY: 80, DELIVERED: 100, CANCELLED: 0, RETURNED: 0, REFUNDED: 0,
    };

    const statusToStatusKey = {
        DELIVERED: "delivered", SHIPPED: "shipped", PROCESSING: "processing",
        CONFIRMED: "confirmed", PENDING: "confirmed", OUT_FOR_DELIVERY: "shipped",
        CANCELLED: "processing", RETURNED: "processing", REFUNDED: "processing",
    };

    const mapOrderToUI = (order) => {
        const itemNames = order.items?.map((i) => i.productName).join(", ") || "Order";
        const totalQty = order.items?.reduce((sum, i) => sum + i.quantity, 0) || 0;
        const productImage = order.items?.[0]?.productImage || null;

        const trackingByStatus = {};
        (order.tracking || []).forEach((t) => { trackingByStatus[t.status] = t; });

        let timeline = TRACKING_STEPS.map((step) => {
            const entry = trackingByStatus[step.key];
            return {
                status: step.status,
                time: entry ? new Date(entry.updatedAt).toLocaleString() : "Pending",
                completed: !!entry,
                icon: step.icon,
                description: entry?.description || `Your order will be ${step.status.toLowerCase()}`,
            };
        });

        if (order.orderStatus === "CANCELLED") {
            const cancelledEntry = trackingByStatus["CANCELLED"];
            const lastCompletedIndex = timeline.reduce(
                (lastIdx, step, idx) => (step.completed ? idx : lastIdx), -1
            );

            timeline = [
                ...timeline.slice(0, lastCompletedIndex + 1),
                {
                    status: "Cancelled",
                    time: cancelledEntry ? new Date(cancelledEntry.updatedAt).toLocaleString() : "-",
                    completed: true,
                    icon: "close-circle",
                    description: cancelledEntry?.description || "Order was cancelled",
                    isCancelled: true,
                },
            ];
        }

        return {
            id: order.orderId,
            product: itemNames,
            productImage,
            category: "Order",
            orderDate: new Date(order.orderedAt).toLocaleDateString(),
            estimatedDelivery: "-",
            status: statusToStatusKey[order.orderStatus] || "confirmed",
            statusText: order.orderStatus.replace(/_/g, " "),
            progress: statusToProgress[order.orderStatus] ?? 0,
            price: `₹${order.totalAmount}`,
            quantity: totalQty,
            trackingNumber: order.trackingNumber || null,
            courier: order.courierName || null,
            timeline,
            raw: order,
        };
    };

    const loadOrders = async () => {
        if (!currentUser?.id) {
            setOrdersLoading(false);
            return;
        }
        setOrdersLoading(true);
        try {
            const orders = await getUserOrders(currentUser.id);
            setProductOrders(orders.map(mapOrderToUI));
        } catch (error) {
            console.error("Failed to load orders:", error);
        } finally {
            setOrdersLoading(false);
        }
    };

    useEffect(() => {
        loadOrders();
    }, [currentUser?.id]);

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 800,
                useNativeDriver: true,
            })
        ]).start();

        startPulseAnimation();
    }, []);

    const startPulseAnimation = () => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, {
                    toValue: 1.1,
                    duration: 1000,
                    useNativeDriver: true,
                }),
                Animated.timing(pulseAnim, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true,
                })
            ])
        ).start();
    };

    const handleTrackOrder = () => {
        if (!orderId.trim()) {
            alert("Please enter an order ID");
            return;
        }

        setIsTracking(true);

        setTimeout(() => {
            const foundOrder = productOrders.find(
                order => order.id.toLowerCase() === orderId.toLowerCase()
            );
            setTrackingResult(foundOrder || null);
            setIsTracking(false);

            if (!foundOrder) {
                alert("No order found with this ID. Please check and try again.");
            }
        }, 500);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'delivered':
                return '#10B981';
            case 'shipped':
                return '#3B82F6';
            case 'processing':
                return '#F59E0B';
            case 'confirmed':
                return '#8B5CF6';
            default:
                return '#6B7280';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'delivered':
                return 'checkmark-circle';
            case 'shipped':
                return 'airplane';
            case 'processing':
                return 'construct';
            case 'confirmed':
                return 'checkmark-circle';
            default:
                return 'help-circle';
        }
    };

    const getProductIcon = (category) => {
        switch (category.toLowerCase()) {
            case 'battery':
                return 'battery-charging';
            case 'esc':
                return 'hardware-chip';
            case 'propellers':
                return 'sync';
            case 'transmitter':
                return 'radio';
            case 'motor':
                return 'cog';
            case 'frame':
                return 'cube';
            case 'camera':
                return 'camera';
            default:
                return 'cube';
        }
    };

    const handleOrderPress = (order) => {
        setSelectedOrder(order);
        setModalVisible(true);
    };

    const renderTrackingInput = () => (
        <Animated.View
            style={[
                styles.trackingInputContainer,
                {
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }]
                }
            ]}
        >
            <LinearGradient
                colors={['#eab308', '#eab308']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.trackingCard}
            >
                <View style={styles.trackingHeader}>
                    <Ionicons name="cube" size={24} color="#fff" />
                    <Text style={styles.trackingTitle}>Track Your Product Order</Text>
                </View>
                <Text style={styles.trackingSubtitle}>
                    Enter your order ID to track your drone parts delivery
                </Text>

                <View style={[styles.inputWrapper, { backgroundColor: colors.card }]}>
                    <View style={[styles.inputIconContainer]}>
                        <Ionicons name="barcode" size={20} color="#eab308" />
                    </View>
                    <TextInput
                        style={[styles.orderInput, { color: colors.text }]}
                        placeholder="Enter Order ID "
                        placeholderTextColor={colors.textSecondary}
                        value={orderId}
                        onChangeText={setOrderId}
                        autoCapitalize="characters"
                    />
                </View>

                <TouchableOpacity
                    style={styles.trackButton}
                    onPress={handleTrackOrder}
                    disabled={isTracking}
                >
                    <LinearGradient
                        colors={['#10B981', '#059669']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.trackButtonGradient}
                    >
                        {isTracking ? (
                            <Animated.View style={[styles.trackingLoader, { transform: [{ scale: pulseAnim }] }]}>
                                <Ionicons name="sync" size={20} color="#fff" />
                            </Animated.View>
                        ) : (
                            <>
                                <Ionicons name="search" size={20} color="#fff" />
                                <Text style={styles.trackButtonText}>Track Order</Text>
                            </>
                        )}
                    </LinearGradient>
                </TouchableOpacity>
            </LinearGradient>
        </Animated.View>
    );

    const renderOrderDetails = (order) => (
        <Animated.View
            style={[
                styles.orderDetailsContainer,
                {
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }]
                }
            ]}
        >
            <View style={[styles.orderSummaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <LinearGradient
                    colors={[getStatusColor(order.status) + '15', getStatusColor(order.status) + '05']}
                    style={styles.orderSummaryGradient}
                >
                    <View style={styles.orderHeader}>
                        <View style={styles.productInfo}>
                            <View style={[styles.productIconContainer, { backgroundColor: getStatusColor(order.status) + '20' }]}>
                                {order.productImage ? (
                                    <Image
                                        source={{ uri: order.productImage }}
                                        style={styles.productDetailImage}
                                        resizeMode="cover"
                                    />
                                ) : (
                                    <Ionicons
                                        name={getProductIcon(order.category)}
                                        size={32}
                                        color={getStatusColor(order.status)}
                                    />
                                )}
                            </View>
                            <View style={styles.productDetails}>
                                <Text style={[styles.productName, { color: colors.text }]}>{order.product}</Text>
                                <Text style={[styles.productCategory, { color: colors.textSecondary }]}>{order.category}</Text>
                                <Text style={[styles.productQuantity, { color: colors.textSecondary }]}>Qty: {order.quantity}</Text>
                            </View>
                        </View>

                        <LinearGradient
                            colors={[getStatusColor(order.status), getStatusColor(order.status) + 'CC']}
                            style={styles.statusBadge}
                        >
                            <Ionicons name={getStatusIcon(order.status)} size={16} color="#fff" />
                            <Text style={styles.statusBadgeText}>{order.statusText}</Text>
                        </LinearGradient>
                    </View>

                    <View style={styles.orderMetaInfo}>
                        <View style={styles.metaItem}>
                            <Ionicons name="document-text" size={16} color={colors.textSecondary} />
                            <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>Order ID:</Text>
                            <Text style={[styles.metaValue, { color: colors.text }]}>{order.id}</Text>
                        </View>
                        <View style={styles.metaItem}>
                            <Ionicons name="calendar" size={16} color={colors.textSecondary} />
                            <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>Ordered:</Text>
                            <Text style={[styles.metaValue, { color: colors.text }]}>{order.orderDate}</Text>
                        </View>
                        <View style={styles.metaItem}>
                            <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
                            <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>Expected:</Text>
                            <Text style={[styles.metaValue, { color: colors.text }]}>{order.estimatedDelivery}</Text>
                        </View>
                        <View style={styles.metaItem}>
                            <Ionicons name="pricetag" size={16} color={colors.textSecondary} />
                            <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>Price:</Text>
                            <Text style={[styles.metaValue, { color: colors.text }]}>{order.price}</Text>
                        </View>
                        {!!order.courier && (
                            <View style={styles.metaItem}>
                                <Ionicons name="bus" size={16} color={colors.textSecondary} />
                                <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>Courier:</Text>
                                <Text style={[styles.metaValue, { color: colors.text }]}>{order.courier}</Text>
                            </View>
                        )}
                        <View style={styles.metaItem}>
                            <Ionicons name="barcode" size={16} color={colors.textSecondary} />
                            <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>Tracking:</Text>
                            <Text style={[styles.metaValue, { color: colors.text }]}>
                                {order.trackingNumber || "Shared once your order is shipped"}
                            </Text>
                        </View>
                    </View>

                    {/* Progress Bar */}
                    <View style={styles.progressSection}>
                        <View style={[styles.progressBarBackground, { backgroundColor: colors.border }]}>
                            <Animated.View
                                style={[
                                    styles.progressBarFill,
                                    {
                                        width: `${order.progress}%`,
                                        backgroundColor: getStatusColor(order.status)
                                    }
                                ]}
                            />
                        </View>
                        <Text style={[styles.progressText, { color: colors.textSecondary }]}>{order.progress}% Complete</Text>
                    </View>
                </LinearGradient>
            </View>

            {order.raw?.orderStatus !== "CANCELLED" && <ShipmentCard order={order.raw} colors={colors} />}

            {order.raw?.orderStatus === "CANCELLED" && !!order.raw.refundStatus && (
                <View style={{ marginTop: 16, marginHorizontal: 16 }}>
                    <RefundStatusCard
                        noun="Order"
                        booking={{
                            status: "CANCELLED",
                            refundStatus: order.raw.refundStatus,
                            refundAmount: order.raw.refundAmount,
                            refundId: order.raw.refundId,
                        }}
                    />
                </View>
            )}

            {/* Timeline */}
            <View style={[styles.timelineContainer, { backgroundColor: colors.background }]}>
                <Text style={[styles.timelineTitle, { color: colors.text }]}>Order Timeline</Text>
                <View style={styles.timeline}>
                    {order.timeline.map((item, index) => (
                        <View key={index} style={styles.timelineItem}>
                            <View style={styles.timelineLeft}>
                                <View style={[
                                    styles.timelineDot,
                                    { backgroundColor: colors.card },
                                    item.completed && { backgroundColor: item.isCancelled ? '#EF4444' : getStatusColor(order.status) },
                                    { borderColor: item.completed ? (item.isCancelled ? '#EF4444' : getStatusColor(order.status)) : colors.border }
                                ]}>
                                    {item.completed ? (
                                        <Ionicons name="checkmark" size={12} color="#fff" />
                                    ) : (
                                        <Ionicons name={item.icon} size={12} color={colors.textSecondary} />
                                    )}
                                </View>
                                {index < order.timeline.length - 1 && (
                                    <View style={[
                                        styles.timelineLine,
                                        { backgroundColor: colors.border },
                                        item.completed && { backgroundColor: item.isCancelled ? '#EF4444' : getStatusColor(order.status) }
                                    ]} />
                                )}
                            </View>
                            <View style={[
                                styles.timelineContent,
                                !item.completed && styles.timelineContentInactive
                            ]}>
                                <Text style={[
                                    styles.timelineStatus,
                                    { color: colors.textSecondary },
                                    item.completed && { color: colors.text }
                                ]}>
                                    {item.status}
                                </Text>
                                <Text style={[styles.timelineDescription, { color: colors.textSecondary }]}>{item.description}</Text>
                                <Text style={[styles.timelineTime, { color: colors.textSecondary }]}>{item.time}</Text>
                            </View>
                        </View>
                    ))}
                </View>
            </View>
            {order.raw?.orderStatus && !['SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED', 'RETURNED', 'REFUNDED'].includes(order.raw.orderStatus) && (
                <TouchableOpacity
                    style={{ backgroundColor: '#FEE2E2', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 16, marginHorizontal: 16 }}
                    onPress={() => handleCancelOrder(order)}
                    disabled={cancelling}
                >
                    <Text style={{ color: '#DC2626', fontWeight: '700' }}>
                        {cancelling ? "Cancelling..." : "Cancel Order"}
                    </Text>
                </TouchableOpacity>
            )}

            {order.raw?.orderStatus === 'DELIVERED' && (
                <TouchableOpacity
                    style={{ backgroundColor: '#FEF3C7', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 16, marginHorizontal: 16 }}
                    onPress={() => setReplacementModalVisible(true)}
                >
                    <Text style={{ color: '#B45309', fontWeight: '700' }}>Request Replacement</Text>
                </TouchableOpacity>
            )}

        </Animated.View>
    );

    const renderProductOrders = () => (
        <Animated.View
            style={[
                styles.productOrdersContainer,
                {
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }]
                }
            ]}
        >
            <View style={styles.sectionHeader}>
                <Ionicons name="list" size={24} color="#eab308" />
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Your Product Orders</Text>
            </View>
            {ordersLoading && (
                <Text style={{ textAlign: 'center', color: colors.textSecondary, marginVertical: 20 }}>Loading your orders...</Text>
            )}
            {!ordersLoading && productOrders.length === 0 && (
                <Text style={{ textAlign: 'center', color: colors.textSecondary, marginVertical: 20 }}>No orders yet</Text>
            )}

            <FlatList
                data={productOrders}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={[styles.productCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                        onPress={() => handleOrderPress(item)}
                        activeOpacity={0.9}
                    >
                        <View style={styles.productCardHeader}>
                            <View style={styles.productCardInfo}>
                                <View style={[styles.productCardIcon, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                                    {item.productImage ? (
                                        <Image
                                            source={{ uri: item.productImage }}
                                            style={styles.productCardImage}
                                            resizeMode="cover"
                                        />
                                    ) : (
                                        <Ionicons
                                            name={getProductIcon(item.category)}
                                            size={28}
                                            color={getStatusColor(item.status)}
                                        />
                                    )}
                                </View>
                                <View style={styles.productCardDetails}>
                                    <Text style={[styles.productCardName, { color: colors.text }]} numberOfLines={2}>
                                        {item.product}
                                    </Text>
                                    <Text style={[styles.productCardCategory, { color: colors.textSecondary }]}>{item.category}</Text>
                                </View>
                            </View>
                            <LinearGradient
                                colors={[getStatusColor(item.status), getStatusColor(item.status) + 'CC']}
                                style={styles.miniStatusBadge}
                            >
                                <Text style={styles.miniStatusText}>{item.statusText}</Text>
                            </LinearGradient>
                        </View>

                        <View style={styles.productCardFooter}>
                            <View style={styles.productCardMeta}>
                                <Text style={[styles.productCardId, { color: colors.textSecondary }]}>{item.id}</Text>
                                {!!item.trackingNumber && item.raw?.orderStatus !== "CANCELLED" && (
                                    <Text style={[styles.productCardId, { color: "#B45309" }]} numberOfLines={1}>
                                        {item.courier ? `${item.courier}: ` : "Tracking: "}{item.trackingNumber}
                                    </Text>
                                )}
                                <Text style={[styles.productCardDate, { color: colors.textSecondary }]}>{item.orderDate}</Text>
                            </View>
                            <View style={styles.productCardPrice}>
                                <Text style={[styles.productCardPriceText, { color: colors.text }]}>{item.price}</Text>
                                <Text style={[styles.productCardQuantity, { color: colors.textSecondary }]}>Qty: {item.quantity}</Text>
                            </View>
                        </View>

                        <View style={[styles.miniProgressBar, { backgroundColor: colors.border }]}>
                            <View style={[
                                styles.miniProgressFill,
                                {
                                    width: `${item.progress}%`,
                                    backgroundColor: getStatusColor(item.status)
                                }
                            ]} />
                        </View>
                    </TouchableOpacity>
                )}
            />
        </Animated.View>
    );

    const getCancellationMessage = (order, alreadyCancelled = false) => {
        const statusMessage = alreadyCancelled
            ? "This order has already been cancelled."
            : "Your order has been cancelled successfully.";
        const refundStatus = order.raw?.refundStatus;

        if (refundStatus === "NOT_APPLICABLE") {
            return `${statusMessage} No payment was collected, so no refund is due.`;
        }
        if (refundStatus) {
            return `${statusMessage} The full amount you paid will be refunded to your original payment method within 5–7 working days.`;
        }

        return statusMessage;
    };

    const handleCancelOrder = (order) => {
        Alert.alert(
            "Cancel Order",
            `Are you sure you want to cancel order ${order.id}? This action cannot be undone.`,
            [
                {
                    text: "No",
                    style: "cancel",
                    onPress: trackAction("order_cancel_declined"),
                },
                {
                    text: "Yes, Cancel",
                    style: "destructive",
                    onPress: trackAction("order_cancel_confirm", async () => {
                        setCancelling(true);
                        try {
                            const res = await cancelOrder(order.raw?.id || order.id, currentUser.id, "Cancelled by customer");
                            setCancelling(false);

                            if (res?.success) {
                                const updated = mapOrderToUI(res.data);
                                Alert.alert("Order Cancelled", getCancellationMessage(updated));
                                setSelectedOrder(updated);
                                setTrackingResult((prev) => (prev ? updated : prev));
                            } else if (res?.message === "This order can no longer be cancelled") {
                                // Backend already processed an earlier attempt successfully
                                Alert.alert("Order Cancelled", getCancellationMessage(order, true));
                            } else {
                                Alert.alert("Error", res?.message || "Failed to cancel order");
                            }
                            await loadOrders();
                        } catch (error) {
                            setCancelling(false);
                            // Network/timeout error — backend may have still processed it, so refresh to check ground truth
                            await loadOrders();
                            Alert.alert(
                                "Please Check",
                                "We couldn't confirm the cancellation due to a network issue. Please pull down to refresh and check your order status."
                            );
                        }
                    }),
                }
            ]
        );
    };

    const renderOrderDetailModal = () => (
        <Modal
            visible={modalVisible}
            animationType="slide"
            transparent={true}
            onRequestClose={() => setModalVisible(false)}
        >
            <View style={styles.modalContainer}>
                <View style={[styles.modalContent, { backgroundColor: colors.background }]}>
                    <View style={[styles.modalHandle, { backgroundColor: colors.border }]} />

                    <View style={styles.modalHeader}>
                        <Text style={[styles.modalTitle, { color: colors.text }]}>Order Details</Text>
                        <TouchableOpacity
                            onPress={() => setModalVisible(false)}
                            style={styles.modalCloseButton}
                        >
                            <Ionicons name="close" size={24} color={colors.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false}>
                        {selectedOrder && renderOrderDetails(selectedOrder)}
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );

    return (
        <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
            <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={colors.background} />
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={[styles.header, { backgroundColor: colors.background }]}>
                    <View style={styles.headerContent}>
                        <TouchableOpacity style={[styles.backButton, { backgroundColor: colors.card }]} onPress={() => navigation.goBack()}>
                            <Ionicons name="chevron-back" size={24} color={colors.text} />
                        </TouchableOpacity>
                        <Text style={[styles.heading, { color: colors.text }]}>Track My Order</Text>
                    </View>

                </View>

                {renderTrackingInput()}

                {trackingResult ? (
                    renderOrderDetails(trackingResult)
                ) : (
                    ""
                )}

                {renderProductOrders()}
                {renderOrderDetailModal()}
            </ScrollView>
            <ReplacementRequestModal
                visible={replacementModalVisible}
                onClose={() => setReplacementModalVisible(false)}
                order={{ id: selectedOrder?.raw?.id }}
                userId={currentUser?.id}
                onSuccess={() => setModalVisible(false)}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    scrollContent: {
        flexGrow: 1,
        paddingBottom: 30,
    },
    header: {
        paddingTop: Platform.OS === 'ios' ? 10 : 20,
        paddingBottom: 10,
        paddingHorizontal: 6,
        borderBottomLeftRadius: 1,
        borderBottomRightRadius: 1,
        shadowColor: '#fff',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    productCardImage: {
        width: '100%',
        height: '100%',
        borderRadius: 12,
    },
    productDetailImage: {
        width: '100%',
        height: '100%',
        borderRadius: 16,
    },
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    heading: {
        fontSize: 24,
        fontWeight: '800',
        color: '#000',
        letterSpacing: 0.5,
    },
    headerSubtitle: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.8)',
        marginLeft: 55,
    },
    trackingInputContainer: {
        marginHorizontal: 20,
        marginTop: 20,
    },
    trackingCard: {
        padding: 20,
        borderRadius: 20,
        shadowColor: '#eab308',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    trackingHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    trackingTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#fff',
        marginLeft: 10,
    },
    trackingSubtitle: {
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.8)',
        marginBottom: 16,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 12,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    inputIconContainer: {
        paddingHorizontal: 12,
    },
    orderInput: {
        flex: 1,
        paddingVertical: 14,
        fontSize: 16,
        color: '#1F2937',
    },
    trackButton: {
        borderRadius: 12,
        overflow: 'hidden',
        shadowColor: '#10B981',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    trackButtonGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
    },
    trackButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
        marginLeft: 8,
    },
    trackingLoader: {
        paddingVertical: 2,
    },
    orderDetailsContainer: {
        marginHorizontal: 20,
        marginTop: 20,
    },
    orderSummaryCard: {
        borderRadius: 6,
        overflow: 'hidden',
        shadowColor: '#b3b3b3',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
    },
    orderSummaryGradient: {
        padding: 20,
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 20,
    },
    productInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    productIconContainer: {
        width: 56,
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    productDetails: {
        flex: 1,
    },
    productName: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1F2937',
        marginBottom: 4,
    },
    productCategory: {
        fontSize: 13,
        color: '#6B7280',
        marginBottom: 2,
    },
    productQuantity: {
        fontSize: 13,
        color: '#6B7280',
        fontWeight: '600',
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    statusBadgeText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '700',
        marginLeft: 4,
    },
    orderMetaInfo: {
        marginBottom: 20,
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    metaLabel: {
        fontSize: 13,
        color: '#6B7280',
        marginLeft: 8,
        marginRight: 4,
    },
    metaValue: {
        fontSize: 13,
        fontWeight: '600',
        color: '#1F2937',
        flex: 1,
    },
    progressSection: {
        marginBottom: 10,
    },
    progressBarBackground: {
        height: 8,
        backgroundColor: '#E5E7EB',
        borderRadius: 4,
        overflow: 'hidden',
        marginBottom: 8,
    },
    progressBarFill: {
        height: '100%',
        borderRadius: 4,
    },
    progressText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1F2937',
        textAlign: 'right',
    },
    timelineContainer: {
        marginTop: 20,
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },
    timelineTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1F2937',
        marginBottom: 20,
    },
    timeline: {
        paddingLeft: 4,
    },
    timelineItem: {
        flexDirection: 'row',
        marginBottom: 0,
    },
    timelineLeft: {
        alignItems: 'center',
        width: 24,
        marginRight: 16,
    },
    timelineDot: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#D1D5DB',
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1,
    },
    timelineLine: {
        width: 2,
        flex: 1,
        backgroundColor: '#E5E7EB',
        marginTop: -2,
        marginBottom: -2,
        minHeight: 20,
    },
    timelineContent: {
        flex: 1,
        paddingBottom: 20,
    },
    timelineContentInactive: {
        opacity: 0.5,
    },
    timelineStatus: {
        fontSize: 15,
        fontWeight: '600',
        color: '#9CA3AF',
        marginBottom: 4,
    },
    timelineDescription: {
        fontSize: 12,
        color: '#6B7280',
        marginBottom: 4,
    },
    timelineTime: {
        fontSize: 12,
        color: '#9CA3AF',
    },
    productOrdersContainer: {
        marginHorizontal: 20,
        marginTop: 30,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1F2937',
        marginLeft: 10,
    },
    productCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },
    productCardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    productCardInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    productCardIcon: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    productCardDetails: {
        flex: 1,
    },
    productCardName: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1F2937',
        marginBottom: 2,
    },
    productCardCategory: {
        fontSize: 12,
        color: '#6B7280',
    },
    miniStatusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        marginLeft: 8,
    },
    miniStatusText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '700',
    },
    productCardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    productCardMeta: {
        flex: 1,
    },
    productCardId: {
        fontSize: 13,
        fontWeight: '600',
        color: '#eab308',
        marginBottom: 2,
    },
    productCardDate: {
        fontSize: 12,
        color: '#6B7280',
    },
    productCardPrice: {
        alignItems: 'flex-end',
    },
    productCardPriceText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1F2937',
    },
    productCardQuantity: {
        fontSize: 11,
        color: '#6B7280',
    },
    miniProgressBar: {
        height: 4,
        backgroundColor: '#E5E7EB',
        borderRadius: 2,
        overflow: 'hidden',
    },
    miniProgressFill: {
        height: '100%',
        borderRadius: 2,
    },
    noResultContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 40,
        marginHorizontal: 20,
    },
    noResultText: {
        fontSize: 16,
        color: '#9CA3AF',
        textAlign: 'center',
        marginTop: 12,
    },
    modalContainer: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#f8f8f8',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        maxHeight: '90%',
        paddingBottom: 30,
    },
    modalHandle: {
        width: 40,
        height: 4,
        backgroundColor: '#838486',
        borderRadius: 2,
        alignSelf: 'center',
        marginTop: 12,
        marginBottom: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 10,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1F2937',
    },
    modalCloseButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
    },
});
