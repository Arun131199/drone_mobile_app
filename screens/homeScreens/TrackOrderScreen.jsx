import { Ionicons } from "@expo/vector-icons";
import React, { useState, useEffect, useRef } from "react";
import {
    ScrollView,
    Text,
    TouchableOpacity,
    View,
    StyleSheet,
    Animated,
    Dimensions,
    StatusBar,
    Platform,
    TextInput,
    Modal,
    FlatList
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from "@react-navigation/native";

const { width } = Dimensions.get('window');

export default function TrackOrdersScreen() {
    const [orderId, setOrderId] = useState("");
    const [trackingResult, setTrackingResult] = useState(null);
    const [isTracking, setIsTracking] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const cardScale = useRef(new Animated.Value(1)).current;
    const navigation = useNavigation()

    // Sample product orders data
    const productOrders = [
        {
            id: "RPC-2024-001",
            product: "LiPo Battery 4S 1500mAh",
            productImage: "battery",
            category: "Battery",
            orderDate: "Jan 15, 2024",
            estimatedDelivery: "Jan 20, 2024",
            status: "shipped",
            statusText: "Shipped",
            progress: 60,
            price: "₹2,499",
            quantity: 2,
            trackingNumber: "TRK123456789IN",
            courier: "BlueDart",
            timeline: [
                {
                    status: "Order Placed",
                    time: "10:30 AM, Jan 15",
                    completed: true,
                    icon: "cart",
                    description: "Your order has been placed successfully"
                },
                {
                    status: "Order Confirmed",
                    time: "10:45 AM, Jan 15",
                    completed: true,
                    icon: "checkmark-circle",
                    description: "Seller has confirmed your order"
                },
                {
                    status: "Processing",
                    time: "11:00 AM, Jan 15",
                    completed: true,
                    icon: "construct",
                    description: "Your order is being processed"
                },
                {
                    status: "Packed",
                    time: "02:00 PM, Jan 15",
                    completed: true,
                    icon: "cube",
                    description: "Your order has been packed"
                },
                {
                    status: "Shipped",
                    time: "06:00 PM, Jan 15",
                    completed: true,
                    icon: "airplane",
                    description: "Your order has been shipped"
                },
                {
                    status: "Out for Delivery",
                    time: "Expected Jan 20",
                    completed: false,
                    icon: "bicycle",
                    description: "Your order will be delivered soon"
                },
                {
                    status: "Delivered",
                    time: "Pending",
                    completed: false,
                    icon: "home",
                    description: "Order delivered successfully"
                }
            ]
        },
        {
            id: "RPC-2024-002",
            product: "30A BLHeli ESC",
            productImage: "esc",
            category: "ESC",
            orderDate: "Jan 18, 2024",
            estimatedDelivery: "Jan 23, 2024",
            status: "processing",
            statusText: "Processing",
            progress: 40,
            price: "₹1,899",
            quantity: 4,
            trackingNumber: "TRK987654321IN",
            courier: "DTDC",
            timeline: [
                {
                    status: "Order Placed",
                    time: "09:00 AM, Jan 18",
                    completed: true,
                    icon: "cart",
                    description: "Your order has been placed successfully"
                },
                {
                    status: "Order Confirmed",
                    time: "09:15 AM, Jan 18",
                    completed: true,
                    icon: "checkmark-circle",
                    description: "Seller has confirmed your order"
                },
                {
                    status: "Processing",
                    time: "10:00 AM, Jan 18",
                    completed: true,
                    icon: "construct",
                    description: "Your order is being processed"
                },
                {
                    status: "Packed",
                    time: "Pending",
                    completed: false,
                    icon: "cube",
                    description: "Your order will be packed"
                },
                {
                    status: "Shipped",
                    time: "Pending",
                    completed: false,
                    icon: "airplane",
                    description: "Your order will be shipped"
                },
                {
                    status: "Out for Delivery",
                    time: "Pending",
                    completed: false,
                    icon: "bicycle",
                    description: "Your order will be out for delivery"
                },
                {
                    status: "Delivered",
                    time: "Pending",
                    completed: false,
                    icon: "home",
                    description: "Order delivered successfully"
                }
            ]
        },
        {
            id: "RPC-2024-003",
            product: "5x4.5 Propellers (CW/CCW)",
            productImage: "propeller",
            category: "Propellers",
            orderDate: "Jan 10, 2024",
            estimatedDelivery: "Jan 15, 2024",
            status: "delivered",
            statusText: "Delivered",
            progress: 100,
            price: "₹599",
            quantity: 10,
            trackingNumber: "TRK456789123IN",
            courier: "India Post",
            timeline: [
                {
                    status: "Order Placed",
                    time: "11:00 AM, Jan 10",
                    completed: true,
                    icon: "cart",
                    description: "Your order has been placed successfully"
                },
                {
                    status: "Order Confirmed",
                    time: "11:15 AM, Jan 10",
                    completed: true,
                    icon: "checkmark-circle",
                    description: "Seller has confirmed your order"
                },
                {
                    status: "Processing",
                    time: "12:00 PM, Jan 10",
                    completed: true,
                    icon: "construct",
                    description: "Your order is being processed"
                },
                {
                    status: "Packed",
                    time: "02:00 PM, Jan 10",
                    completed: true,
                    icon: "cube",
                    description: "Your order has been packed"
                },
                {
                    status: "Shipped",
                    time: "04:00 PM, Jan 10",
                    completed: true,
                    icon: "airplane",
                    description: "Your order has been shipped"
                },
                {
                    status: "Out for Delivery",
                    time: "09:00 AM, Jan 15",
                    completed: true,
                    icon: "bicycle",
                    description: "Your order is out for delivery"
                },
                {
                    status: "Delivered",
                    time: "11:30 AM, Jan 15",
                    completed: true,
                    icon: "home",
                    description: "Order delivered successfully"
                }
            ]
        },
        {
            id: "RPC-2024-004",
            product: "FrSky Taranis X9D+",
            productImage: "transmitter",
            category: "Transmitter",
            orderDate: "Jan 20, 2024",
            estimatedDelivery: "Jan 25, 2024",
            status: "confirmed",
            statusText: "Confirmed",
            progress: 20,
            price: "₹24,999",
            quantity: 1,
            trackingNumber: "Pending",
            courier: "To be assigned",
            timeline: [
                {
                    status: "Order Placed",
                    time: "03:00 PM, Jan 20",
                    completed: true,
                    icon: "cart",
                    description: "Your order has been placed successfully"
                },
                {
                    status: "Order Confirmed",
                    time: "03:15 PM, Jan 20",
                    completed: true,
                    icon: "checkmark-circle",
                    description: "Seller has confirmed your order"
                },
                {
                    status: "Processing",
                    time: "Pending",
                    completed: false,
                    icon: "construct",
                    description: "Your order will be processed"
                },
                {
                    status: "Packed",
                    time: "Pending",
                    completed: false,
                    icon: "cube",
                    description: "Your order will be packed"
                },
                {
                    status: "Shipped",
                    time: "Pending",
                    completed: false,
                    icon: "airplane",
                    description: "Your order will be shipped"
                },
                {
                    status: "Out for Delivery",
                    time: "Pending",
                    completed: false,
                    icon: "bicycle",
                    description: "Your order will be out for delivery"
                },
                {
                    status: "Delivered",
                    time: "Pending",
                    completed: false,
                    icon: "home",
                    description: "Order delivered successfully"
                }
            ]
        }
    ];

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

        // Simulate API call
        setTimeout(() => {
            const foundOrder = productOrders.find(
                order => order.id.toLowerCase() === orderId.toLowerCase()
            );
            setTrackingResult(foundOrder || null);
            setIsTracking(false);

            if (!foundOrder) {
                alert("No order found with this ID. Please check and try again.");
            }
        }, 1500);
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

                <View style={styles.inputWrapper}>
                    <View style={styles.inputIconContainer}>
                        <Ionicons name="barcode" size={20} color="#eab308" />
                    </View>
                    <TextInput
                        style={styles.orderInput}
                        placeholder="Enter Order ID "
                        placeholderTextColor="#9CA3AF"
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
            <View style={styles.orderSummaryCard}>
                <LinearGradient
                    colors={[getStatusColor(order.status) + '15', getStatusColor(order.status) + '05']}
                    style={styles.orderSummaryGradient}
                >
                    <View style={styles.orderHeader}>
                        <View style={styles.productInfo}>
                            <View style={[styles.productIconContainer, { backgroundColor: getStatusColor(order.status) + '20' }]}>
                                <Ionicons
                                    name={getProductIcon(order.category)}
                                    size={32}
                                    color={getStatusColor(order.status)}
                                />
                            </View>
                            <View style={styles.productDetails}>
                                <Text style={styles.productName}>{order.product}</Text>
                                <Text style={styles.productCategory}>{order.category}</Text>
                                <Text style={styles.productQuantity}>Qty: {order.quantity}</Text>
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
                            <Ionicons name="document-text" size={16} color="#6B7280" />
                            <Text style={styles.metaLabel}>Order ID:</Text>
                            <Text style={styles.metaValue}>{order.id}</Text>
                        </View>
                        <View style={styles.metaItem}>
                            <Ionicons name="calendar" size={16} color="#6B7280" />
                            <Text style={styles.metaLabel}>Ordered:</Text>
                            <Text style={styles.metaValue}>{order.orderDate}</Text>
                        </View>
                        <View style={styles.metaItem}>
                            <Ionicons name="calendar-outline" size={16} color="#6B7280" />
                            <Text style={styles.metaLabel}>Expected:</Text>
                            <Text style={styles.metaValue}>{order.estimatedDelivery}</Text>
                        </View>
                        <View style={styles.metaItem}>
                            <Ionicons name="pricetag" size={16} color="#6B7280" />
                            <Text style={styles.metaLabel}>Price:</Text>
                            <Text style={styles.metaValue}>{order.price}</Text>
                        </View>
                        {order.status !== 'confirmed' && (
                            <View style={styles.metaItem}>
                                <Ionicons name="bus" size={16} color="#6B7280" />
                                <Text style={styles.metaLabel}>Courier:</Text>
                                <Text style={styles.metaValue}>{order.courier}</Text>
                            </View>
                        )}
                        <View style={styles.metaItem}>
                            <Ionicons name="barcode" size={16} color="#6B7280" />
                            <Text style={styles.metaLabel}>Tracking:</Text>
                            <Text style={styles.metaValue}>{order.trackingNumber}</Text>
                        </View>
                    </View>

                    {/* Progress Bar */}
                    <View style={styles.progressSection}>
                        <View style={styles.progressBarBackground}>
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
                        <Text style={styles.progressText}>{order.progress}% Complete</Text>
                    </View>
                </LinearGradient>
            </View>

            {/* Timeline */}
            <View style={styles.timelineContainer}>
                <Text style={styles.timelineTitle}>Order Timeline</Text>
                <View style={styles.timeline}>
                    {order.timeline.map((item, index) => (
                        <View key={index} style={styles.timelineItem}>
                            <View style={styles.timelineLeft}>
                                <View style={[
                                    styles.timelineDot,
                                    item.completed && { backgroundColor: getStatusColor(order.status) },
                                    { borderColor: item.completed ? getStatusColor(order.status) : '#D1D5DB' }
                                ]}>
                                    {item.completed ? (
                                        <Ionicons name="checkmark" size={12} color="#fff" />
                                    ) : (
                                        <Ionicons name={item.icon} size={12} color="#9CA3AF" />
                                    )}
                                </View>
                                {index < order.timeline.length - 1 && (
                                    <View style={[
                                        styles.timelineLine,
                                        item.completed && { backgroundColor: getStatusColor(order.status) }
                                    ]} />
                                )}
                            </View>
                            <View style={[
                                styles.timelineContent,
                                !item.completed && styles.timelineContentInactive
                            ]}>
                                <Text style={[
                                    styles.timelineStatus,
                                    item.completed && { color: '#1F2937' }
                                ]}>
                                    {item.status}
                                </Text>
                                <Text style={styles.timelineDescription}>{item.description}</Text>
                                <Text style={styles.timelineTime}>{item.time}</Text>
                            </View>
                        </View>
                    ))}
                </View>
            </View>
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
                <Text style={styles.sectionTitle}>Your Product Orders</Text>
            </View>

            <FlatList
                data={productOrders}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={styles.productCard}
                        onPress={() => handleOrderPress(item)}
                        activeOpacity={0.9}
                    >
                        <View style={styles.productCardHeader}>
                            <View style={styles.productCardInfo}>
                                <View style={[styles.productCardIcon, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                                    <Ionicons
                                        name={getProductIcon(item.category)}
                                        size={28}
                                        color={getStatusColor(item.status)}
                                    />
                                </View>
                                <View style={styles.productCardDetails}>
                                    <Text style={styles.productCardName} numberOfLines={2}>
                                        {item.product}
                                    </Text>
                                    <Text style={styles.productCardCategory}>{item.category}</Text>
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
                                <Text style={styles.productCardId}>{item.id}</Text>
                                <Text style={styles.productCardDate}>{item.orderDate}</Text>
                            </View>
                            <View style={styles.productCardPrice}>
                                <Text style={styles.productCardPriceText}>{item.price}</Text>
                                <Text style={styles.productCardQuantity}>Qty: {item.quantity}</Text>
                            </View>
                        </View>

                        <View style={styles.miniProgressBar}>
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

    const renderOrderDetailModal = () => (
        <Modal
            visible={modalVisible}
            animationType="slide"
            transparent={true}
            onRequestClose={() => setModalVisible(false)}
        >
            <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHandle} />

                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Order Details</Text>
                        <TouchableOpacity
                            onPress={() => setModalVisible(false)}
                            style={styles.modalCloseButton}
                        >
                            <Ionicons name="close" size={24} color="#6B7280" />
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
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <LinearGradient
                    colors={['#fff', '#fff']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.header}
                >
                    <View style={styles.headerContent}>
                        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                            <Ionicons name="chevron-back" size={24} />
                        </TouchableOpacity>
                        <Text style={styles.heading}>Track My Order</Text>
                    </View>

                </LinearGradient>

                {renderTrackingInput()}

                {trackingResult ? (
                    renderOrderDetails(trackingResult)
                ) : (
                    ""
                )}

                {renderProductOrders()}
                {renderOrderDetailModal()}
            </ScrollView>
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