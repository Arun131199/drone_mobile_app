import { Ionicons } from "@expo/vector-icons";
import { useState, useRef, useEffect } from "react";
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    Alert,
    Dimensions,
    Animated,
    Easing,
    Modal,
    ActivityIndicator
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { Controller, useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { getCityStateFromPincode } from "../../utils/pincodeData";
import { addAddress, updateAddress } from "../../redux/addressSlice";
import { useTheme } from "../../contexts/ThemeContext";
import { getUserAddresses } from "../../service/addressApi";
import { setAddresses } from "../../redux/addressSlice";
import NotificationModal from "../../components/NotificationModal";
import { syncNotifications, getNotifications, getUnreadCount, markAllAsRead, clearNotifications } from "../../service/notificationCenter";
import { Analytics } from "../../service/analytics";

const { width, height } = Dimensions.get('window');

const ConfettiPiece = ({ x, y, color, size, rotate, duration }) => {
    const translateX = useRef(new Animated.Value(0)).current;
    const translateY = useRef(new Animated.Value(0)).current;
    const opacity = useRef(new Animated.Value(1)).current;
    const rotation = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const randomX = (Math.random() - 0.5) * 600;
        const randomY = -Math.random() * 400 - 100;

        Animated.parallel([
            Animated.timing(translateX, {
                toValue: randomX,
                duration: duration || 1000,
                useNativeDriver: true,
                easing: Easing.ease,
            }),
            Animated.timing(translateY, {
                toValue: randomY,
                duration: duration || 1000,
                useNativeDriver: true,
                easing: Easing.ease,
            }),
            Animated.timing(opacity, {
                toValue: 0,
                duration: duration || 1000,
                useNativeDriver: true,
                delay: 500,
            }),
            Animated.timing(rotation, {
                toValue: 360,
                duration: duration || 800,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    return (
        <Animated.View
            style={[
                styles.confettiPiece,
                {
                    left: x,
                    top: y,
                    width: size || 8,
                    height: size || 8,
                    backgroundColor: color,
                    transform: [
                        { translateX },
                        { translateY },
                        {
                            rotate: rotation.interpolate({
                                inputRange: [0, 360],
                                outputRange: ['0deg', '360deg']
                            })
                        }
                    ],
                    opacity,
                },
            ]}
        />
    );
};

const FireworkBurst = ({ x, y, colors }) => {
    const [particles, setParticles] = useState([]);

    useEffect(() => {
        const newParticles = [];
        const numParticles = 40;

        for (let i = 0; i < numParticles; i++) {
            const angle = (Math.PI * 2 * i) / numParticles;
            const distance = 50 + Math.random() * 150;
            const size = 4 + Math.random() * 8;
            const color = colors[Math.floor(Math.random() * colors.length)];

            newParticles.push({
                id: i,
                x: x + Math.cos(angle) * 20,
                y: y + Math.sin(angle) * 20,
                translateX: Math.cos(angle) * distance,
                translateY: Math.sin(angle) * distance,
                size,
                color,
                duration: 600 + Math.random() * 400,
                delay: Math.random() * 200,
            });
        }

        setParticles(newParticles);
    }, [x, y]);

    return (
        <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
            {particles.map((p) => (
                <AnimatedParticle key={p.id} {...p} />
            ))}
        </View>
    );
};

const AnimatedParticle = ({ x, y, translateX, translateY, size, color, duration, delay }) => {
    const animatedValue = useRef(new Animated.Value(0)).current;
    const opacity = useRef(new Animated.Value(1)).current;
    const scale = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        Animated.sequence([
            Animated.delay(delay),
            Animated.parallel([
                Animated.timing(animatedValue, {
                    toValue: 1,
                    duration: duration,
                    useNativeDriver: true,
                    easing: Easing.out(Easing.ease),
                }),
                Animated.timing(opacity, {
                    toValue: 0,
                    duration: duration,
                    useNativeDriver: true,
                    delay: duration * 0.3,
                }),
                Animated.timing(scale, {
                    toValue: 0,
                    duration: duration * 0.8,
                    useNativeDriver: true,
                    delay: duration * 0.2,
                }),
            ]),
        ]).start();
    }, []);

    const translateXValue = animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [0, translateX],
    });

    const translateYValue = animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [0, translateY],
    });

    return (
        <Animated.View
            style={[
                styles.fireworkParticle,
                {
                    left: x,
                    top: y,
                    width: size,
                    height: size,
                    backgroundColor: color,
                    transform: [
                        { translateX: translateXValue },
                        { translateY: translateYValue },
                        { scale },
                    ],
                    opacity,
                },
            ]}
        />
    );
};

const Sparkle = ({ x, y, color, size }) => {
    const animatedValue = useRef(new Animated.Value(0)).current;
    const scale = useRef(new Animated.Value(0)).current;
    const opacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.sequence([
            Animated.parallel([
                Animated.timing(animatedValue, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: true,
                }),
                Animated.timing(scale, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: true,
                    easing: Easing.bounce,
                }),
                Animated.timing(opacity, {
                    toValue: 1,
                    duration: 100,
                    useNativeDriver: true,
                }),
            ]),
            Animated.delay(400),
            Animated.parallel([
                Animated.timing(opacity, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.timing(scale, {
                    toValue: 2,
                    duration: 300,
                    useNativeDriver: true,
                }),
            ]),
        ]).start();
    }, []);

    const rotate = animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    return (
        <Animated.View
            style={[
                styles.sparkle,
                {
                    left: x,
                    top: y,
                    width: size || 6,
                    height: size || 6,
                    backgroundColor: color,
                    transform: [{ scale }, { rotate }],
                    opacity,
                },
            ]}
        />
    );
};

export default function ProductBuyScreen({ route }) {
    const { product, quantity, products } = route.params || {};
    const { _isDark, colors } = useTheme();
    const navigation = useNavigation();
    const items = products || (product ? [{ ...product, quantity: quantity || 1 }] : []);
    const [productQuantity, setProductQuantity] = useState(quantity || (items[0]?.quantity || 1));
    const [isLiked, setIsLiked] = useState(false);
    const [isCouponApplied, setIsCouponApplied] = useState(false);
    const [couponDiscount, setCouponDiscount] = useState(0);
    const [showCelebration, setShowCelebration] = useState(false);
    const [_celebrationType, setCelebrationType] = useState('');
    const [_fireworks, setFireworks] = useState([]);
    const [sparkles, setSparkles] = useState([]);
    const [confettiPieces, setConfettiPieces] = useState([]);
    const [bursts, setBursts] = useState([]);
    const [addressLoading, setAddressLoading] = useState(true)
    const productPrice = product?.price || 0;
    const subtotal = items.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
    const finalPrice = products ? subtotal : productQuantity * productPrice;
    const taxPrice = (finalPrice * 0.18).toFixed(2);
    const shippingPrice = finalPrice > 500 ? 0 : 40;
    const totalPrice = (finalPrice + parseFloat(taxPrice) + shippingPrice - couponDiscount).toFixed(2);
    const [openModel, setOpenModel] = useState(false)
    const [isEditingAddress, setIsEditingAddress] = useState(false)
    const [selectedAddressId, setSelectedAddressId] = useState(null)
    const [notificationModalVisible, setNotificationModalVisible] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [notificationsLoading, setNotificationsLoading] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    const currentUser = useSelector((state) => state.auth.user)
    const currentAddress = useSelector((state) => state.address.addressItem)
    const { control, formState: { errors }, reset, handleSubmit, watch } = useForm({
        defaultValues: {
            coupon: ''
        }
    });

    useEffect(() => {
        if (currentAddress?.length) {
            if (!selectedAddressId || !currentAddress.some((item) => item.id === selectedAddressId)) {
                const defaultAddress = currentAddress.find((item) => item.isDefault);
                setSelectedAddressId(defaultAddress ? defaultAddress.id : currentAddress[0].id);
            }
        }
    }, [currentAddress, selectedAddressId]);

    const [getaddress, setAddress] = useState({
        houseNo: "",
        streetName: "",
        landmark: "",
        city: "",
        pincode: "",
        state: ""
    });

    const dispatch = useDispatch()
    const handleOnchange = (name, value) => {
        if (name === "pincode") {
            const locationData = getCityStateFromPincode(value);

            if (locationData) {
                setAddress((prev) => ({
                    ...prev,
                    [name]: value,
                    city: locationData.city,
                    state: locationData.state
                }));
            } else {
                setAddress((prev) => ({
                    ...prev,
                    [name]: value
                }));
            }
        } else {
            setAddress((prev) => ({
                ...prev,
                [name]: value
            }))
        }
    }

    const handleSaveAddress = () => {
        if (
            !getaddress.houseNo ||
            !getaddress.streetName ||
            !getaddress.pincode ||
            !getaddress.city ||
            !getaddress.state
        ) {
            Alert.alert("Please fill all fields");
            return;
        }

        const addressPayload = {
            id: isEditingAddress && selectedAddressId ? selectedAddressId : Date.now(),
            ...getaddress,
        };

        if (isEditingAddress && selectedAddressId) {
            dispatch(updateAddress(addressPayload));
        } else {
            dispatch(addAddress(addressPayload));
        }

        setSelectedAddressId(addressPayload.id);
        setOpenModel(false);
        setIsEditingAddress(false);

        setAddress({
            houseNo: "",
            streetName: "",
            landmark: "",
            city: "",
            pincode: "",
            state: "",
        });
    };

    const handleEditAddress = () => {
        Analytics.logButton("edit_delivery_address");
        navigation.navigate("Address");
    };


    const handleAddNewAddress = () => {
        Analytics.logButton("add_delivery_address");
        navigation.navigate("Address");
    };
    const couponCode = watch('coupon');

    // Trigger celebration effects
    const triggerCelebration = (type = 'full') => {
        setShowCelebration(true);
        setCelebrationType(type);

        const newBursts = [];
        const burstCount = type === 'full' ? 8 : 4;
        for (let i = 0; i < burstCount; i++) {
            newBursts.push({
                id: i,
                x: 50 + Math.random() * (width - 100),
                y: 100 + Math.random() * (height - 250),
                colors: ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF', '#FF6B9D', '#C084FC', '#FBBF24', '#34D399'],
            });
        }
        setBursts(newBursts);

        // Generate sparkles
        const newSparkles = [];
        for (let i = 0; i < 30; i++) {
            newSparkles.push({
                id: i,
                x: Math.random() * width,
                y: Math.random() * height,
                color: ['#FFD93D', '#FF6B6B', '#4D96FF', '#6BCB77', '#FF6B9D', '#C084FC'][Math.floor(Math.random() * 6)],
                size: 4 + Math.random() * 8,
                delay: Math.random() * 500,
            });
        }
        setSparkles(newSparkles);

        // Generate confetti
        const newConfetti = [];
        const colors = ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF', '#FF6B9D', '#C084FC', '#FBBF24', '#34D399'];
        for (let i = 0; i < 60; i++) {
            newConfetti.push({
                id: i,
                x: Math.random() * width,
                y: -20 - Math.random() * 100,
                color: colors[Math.floor(Math.random() * colors.length)],
                size: 6 + Math.random() * 10,
                duration: 1500 + Math.random() * 1000,
                delay: Math.random() * 500,
            });
        }
        setConfettiPieces(newConfetti);

        setTimeout(() => {
            setShowCelebration(false);
            setBursts([]);
            setSparkles([]);
            setConfettiPieces([]);
        }, 3000);
    };

    const applyCoupon = () => {
        if (couponCode?.toUpperCase() === 'SAVE20') {
            const discount = finalPrice * 0.20;
            setCouponDiscount(discount);
            setIsCouponApplied(true);
            triggerCelebration('full');
            Alert.alert('🎉 Amazing!', 'You saved 20%! ✨');
        } else if (couponCode?.toUpperCase() === 'SAVE10') {
            const discount = finalPrice * 0.10;
            setCouponDiscount(discount);
            setIsCouponApplied(true);
            triggerCelebration('simple');
            Alert.alert('🎉 Great!', 'You saved 10%! ✨');
        } else if (couponCode?.toUpperCase() === 'FREESHIP') {
            setCouponDiscount(40);
            setIsCouponApplied(true);
            triggerCelebration('simple');
            Alert.alert('🎉 Awesome!', 'Free shipping applied! 🚀');
        } else if (couponCode?.trim()) {
            Alert.alert('❌ Invalid', 'Please enter a valid coupon code');
        } else {
            Alert.alert('⚠️', 'Please enter a coupon code');
        }
    };

    const removeCoupon = () => {
        setCouponDiscount(0);
        setIsCouponApplied(false);
        reset({ coupon: '' });
    };

    const handleQuantityChange = (type) => {
        if (type === 'increment') {
            Analytics.logButton("increase_quantity", {
                product_name: product?.name || "cart",
                current_quantity: productQuantity,
            });

            setProductQuantity(prev => prev + 1);
        } else {
            Analytics.logButton("decrease_quantity", {
                product_name: product?.name || "cart",
                current_quantity: productQuantity,
            });

            if (productQuantity > 1) {
                setProductQuantity(prev => prev - 1);
            } else {
                Alert.alert(
                    'Remove Item?',
                    'Do you want to remove this item from cart?',
                    [
                        { text: 'Cancel', style: 'cancel' },
                        {
                            text: 'Remove',
                            onPress: () => navigation.goBack(),
                            style: 'destructive'
                        }
                    ]
                );
            }
        }
    };

    const handleCheckout = () => {
        Analytics.logButton("proceed_to_checkout", {
            total_amount: Number(totalPrice),
            currency: "INR",
            item_count: items.length,
        });
        if (!selectedAddressId) {
            Alert.alert('Address Required', 'Please select or add a delivery address first');
            return;
        }

        Alert.alert(
            'Confirm Order',
            `Total Amount: ₹${totalPrice}\n\nDo you want to proceed with the order?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Place Order',
                    onPress: () => {
                        navigation.navigate("Checkout", {
                            items,
                            totalPrice,
                            addressId: selectedAddressId,
                        });
                    }
                }
            ]
        );
    };

    const handleOpenNotifications = async () => {
        setNotificationModalVisible(true);
        setNotificationsLoading(true);
        try {
            await syncNotifications(currentUser?.id);
            const list = await getNotifications();
            setNotifications(list);
            await markAllAsRead();
            setUnreadCount(0);
        } catch (error) {
            Alert.alert("Failed to load notifications", error);
        } finally {
            setNotificationsLoading(false);
        }
    };

    const handleClearNotifications = async () => {
        await clearNotifications();
        setNotifications([]);
    };

    useEffect(() => {
        const loadAddresses = async () => {
            if (!currentUser?.id) {
                setAddressLoading(false);
                return;
            }
            setAddressLoading(true);
            try {
                const data = await getUserAddresses(currentUser.id);
                dispatch(setAddresses(data));
            } catch {
            } finally {
                setAddressLoading(false);
            }
        };
        loadAddresses();
    }, [currentUser?.id]);

    useEffect(() => {
        const loadUnreadCount = async () => {
            if (!currentUser?.id) return;
            await syncNotifications(currentUser.id);
            const count = await getUnreadCount();
            setUnreadCount(count);
        };
        loadUnreadCount();
    }, [currentUser?.id]);

    useEffect(() => {
        Analytics.logScreen("shopping_cart");
    }, []);

    return (
        <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Celebration Effects Overlay */}
                {showCelebration && (
                    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
                        {/* Background flash */}
                        <Animated.View
                            style={[
                                styles.celebrationFlash,
                                {
                                    opacity: 0.3,
                                }
                            ]}
                        />

                        {/* Fireworks/Bursts */}
                        {bursts.map((burst) => (
                            <FireworkBurst key={burst.id} x={burst.x} y={burst.y} colors={burst.colors} />
                        ))}


                        {sparkles.map((sparkle) => (
                            <Sparkle
                                key={sparkle.id}
                                x={sparkle.x}
                                y={sparkle.y}
                                color={sparkle.color}
                                size={sparkle.size}
                            />
                        ))}

                        {/* Confetti */}
                        {confettiPieces.map((piece) => (
                            <ConfettiPiece
                                key={piece.id}
                                x={piece.x}
                                y={piece.y}
                                color={piece.color}
                                size={piece.size}
                                duration={piece.duration}
                            />
                        ))}

                        {/* Celebration Text */}
                        <Animated.View style={styles.celebrationTextContainer}>
                            <Text style={styles.celebrationEmoji}>🎉</Text>
                            <Text style={styles.celebrationText}>Coupon Applied!</Text>
                            <Text style={styles.celebrationSubText}>✨ You saved ₹{couponDiscount.toFixed(2)} ✨</Text>
                        </Animated.View>
                    </View>
                )}

                {/* Header */}
                <View style={[styles.header, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        style={[styles.iconButton, { backgroundColor: colors.card }]}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="chevron-back" size={24} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>Shopping Cart</Text>
                    <TouchableOpacity style={[styles.iconButton, { backgroundColor: colors.card }]} activeOpacity={0.7} onPress={handleOpenNotifications}>
                        {unreadCount > 0 && (
                            <View style={styles.notificationBadge}>
                                <Text style={styles.badgeText}>{unreadCount > 9 ? "9+" : unreadCount}</Text>
                            </View>
                        )}
                        <Ionicons name="notifications-outline" size={24} color={colors.text} />
                    </TouchableOpacity>
                </View>

                {/* Product Card */}
                <View style={[styles.productCard, { backgroundColor: colors.card, borderColor: colors.border }, isCouponApplied && styles.productCardCelebration]}>
                    {products ? (
                        <View style={styles.cartItemsContainer}>
                            {items.map((item, index) => (
                                <View key={`${item.id || item.name}-${index}`} style={[styles.cartItemRow, { borderBottomColor: colors.border }]}>
                                    <Image
                                        source={{ uri: item.images?.[0] || 'https://via.placeholder.com/80' }}
                                        style={styles.cartItemImage}
                                        resizeMode="cover"
                                    />
                                    <View style={styles.cartItemContent}>
                                        <Text style={[styles.cartItemName, { color: colors.text }]} numberOfLines={2}>{item.name}</Text>
                                        <Text style={[styles.cartItemMeta, { color: colors.textSecondary }]}>Qty: {item.quantity || 1}</Text>
                                        <Text style={[styles.cartItemPrice, { color: colors.text }]}>₹{((item.price || 0) * (item.quantity || 1)).toFixed(2)}</Text>
                                    </View>
                                </View>
                            ))}
                        </View>
                    ) : (
                        <>
                            <Image
                                source={{ uri: product?.images?.[0] || 'https://via.placeholder.com/100' }}
                                style={styles.productImage}
                                resizeMode="cover"
                            />

                            <View style={styles.productDetails}>
                                <Text style={[styles.productName, { color: colors.text }]} numberOfLines={2}>
                                    {product?.name || 'Product Name'}
                                </Text>

                                <View style={styles.priceContainer}>
                                    <Text style={[styles.currencySymbol, { color: colors.text }]}>₹</Text>
                                    <Text style={[styles.productPrice, { color: colors.text }]}>
                                        {productPrice.toFixed(2)}
                                    </Text>
                                </View>

                                <View style={styles.quantityContainer}>
                                    <TouchableOpacity
                                        onPress={() => handleQuantityChange('decrement')}
                                        style={styles.quantityButton}
                                        activeOpacity={0.7}
                                    >
                                        <Ionicons
                                            name={productQuantity === 1 ? "trash-outline" : "remove-outline"}
                                            size={18}
                                            color="#fff"
                                        />
                                    </TouchableOpacity>

                                    <View style={[styles.quantityDisplay, { backgroundColor: colors.background, borderColor: colors.border }]}>
                                        <Text style={[styles.quantityText, { color: colors.text }]}>{productQuantity}</Text>
                                    </View>

                                    <TouchableOpacity
                                        onPress={() => handleQuantityChange('increment')}
                                        style={styles.quantityButton}
                                        activeOpacity={0.7}
                                    >
                                        <Ionicons name="add-outline" size={20} color="#fff" />
                                    </TouchableOpacity>
                                </View>
                            </View>

                            <View style={styles.actionButtons}>
                                <TouchableOpacity
                                    onPress={() => setIsLiked(!isLiked)}
                                    style={[styles.iconActionButton,]}
                                    activeOpacity={0.7}
                                >
                                    <Ionicons
                                        name={isLiked ? "heart" : "heart-outline"}
                                        size={22}
                                        color={isLiked ? "#e74c3c" : colors.textSecondary}
                                    />
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={() => navigation.goBack()}
                                    style={[styles.iconActionButton]}
                                    activeOpacity={0.7}
                                >
                                    <Ionicons name="trash-outline" size={22} color="#e74c3c" />
                                </TouchableOpacity>
                            </View>
                        </>
                    )}
                </View>

                {/* Coupon Section */}
                <View style={[styles.couponContainer, { backgroundColor: colors.card, borderColor: colors.border }, isCouponApplied && styles.couponContainerSuccess]}>
                    <Controller
                        control={control}
                        name="coupon"
                        render={({ field: { value, onChange } }) => (
                            <View style={[styles.couponInputWrapper, { backgroundColor: colors.background, borderColor: colors.border }]}>
                                <Ionicons name="pricetag-outline" size={20} color="#eab308" />
                                <TextInput
                                    value={value}
                                    onChangeText={onChange}
                                    placeholder="Enter promo code"
                                    placeholderTextColor={colors.textSecondary}
                                    style={[styles.couponInput, { color: colors.text }]}
                                    editable={!isCouponApplied}
                                />
                                {isCouponApplied ? (
                                    <TouchableOpacity
                                        onPress={removeCoupon}
                                        style={styles.removeCouponButton}
                                    >
                                        <Text style={styles.removeCouponText}>Remove</Text>
                                    </TouchableOpacity>
                                ) : (
                                    <TouchableOpacity
                                        onPress={applyCoupon}
                                        style={styles.applyButton}
                                        activeOpacity={0.7}
                                    >
                                        <Text style={styles.applyButtonText}>Apply ✨</Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        )}
                    />
                    {isCouponApplied && (
                        <Animated.View style={[styles.couponApplied, { opacity: 1 }]}>
                            <Ionicons name="checkmark-circle" size={16} color="#eab308" />
                            <Text style={[styles.couponAppliedText, { color: colors.text }]}>
                                🎉 Coupon applied! You saved ₹{couponDiscount.toFixed(2)}
                            </Text>
                        </Animated.View>
                    )}
                </View>

                <View style={[styles.addressContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <View style={styles.addressHeader}>
                        <Text style={[styles.addressTitle, { color: colors.text }]}>
                            Delivery Address
                        </Text>

                        {currentAddress?.length > 0 && (
                            <TouchableOpacity
                                onPress={handleAddNewAddress}
                            >
                                <Text style={styles.manageText}>
                                    Manage
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    {addressLoading ? (
                        <View style={{ paddingVertical: 20, alignItems: 'center' }}>
                            <ActivityIndicator size="small" color="#eab308" />
                        </View>
                    ) : !currentAddress || currentAddress.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <Ionicons
                                name="location-outline"
                                size={45}
                                color={colors.textSecondary}
                            />
                            <Text style={[styles.emptyTitle, { color: colors.text }]}>
                                No Delivery Address
                            </Text>
                            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                                Add your delivery address to continue.
                            </Text>
                            <TouchableOpacity
                                style={styles.addButton}
                                onPress={handleAddNewAddress}
                            >
                                <Ionicons
                                    name="add"
                                    size={18}
                                    color="#fff"
                                />
                                <Text style={styles.addButtonText}>
                                    Add Address
                                </Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View>
                            {
                                currentAddress.map((item) => {
                                    const isSelected = selectedAddressId === item.id;

                                    return (
                                        <TouchableOpacity
                                            key={item.id}
                                            style={[styles.addressCard, { backgroundColor: colors.background, borderColor: colors.border }, isSelected && styles.selectedAddressCard]}
                                            activeOpacity={0.85}
                                            onPress={() => {
                                                Analytics.logButton("select_delivery_address", {
                                                    city: item.city,
                                                });

                                                setSelectedAddressId(item.id);
                                            }}
                                        >
                                            <View style={styles.addressCardContent}>
                                                <View style={styles.addressRadioWrapper}>
                                                    <View style={[styles.addressRadioOuter, { borderColor: colors.border }, isSelected && styles.addressRadioOuterSelected]}>
                                                        {isSelected && <View style={styles.addressRadioInner} />}
                                                    </View>
                                                </View>
                                                <View style={styles.addressInfoContent}>
                                                    <Text style={[styles.name, { color: colors.text }]}>
                                                        {item.fullName} · {item.mobile}
                                                    </Text>

                                                    <Text style={[styles.address, { color: colors.textSecondary }]}>
                                                        {item.address}
                                                    </Text>

                                                    {item.landmark ? (
                                                        <Text style={[styles.address, { color: colors.textSecondary }]}>
                                                            Landmark: {item.landmark}
                                                        </Text>
                                                    ) : null}

                                                    <Text style={[styles.address, { color: colors.textSecondary }]}>
                                                        {item.city} - {item.postalCode}
                                                    </Text>

                                                    <Text style={[styles.address, { color: colors.textSecondary }]}>
                                                        {item.state}
                                                    </Text>
                                                </View>
                                            </View>

                                            <TouchableOpacity
                                                style={styles.editAddressButton}
                                                onPress={() => handleEditAddress(item)}
                                            >
                                                <Ionicons name="create-outline" size={16} color="#eab308" />
                                            </TouchableOpacity>
                                        </TouchableOpacity>
                                    );
                                })
                            }
                            <TouchableOpacity
                                style={[styles.addNewAddressButton, { borderColor: colors.border }]}
                                onPress={handleAddNewAddress}
                            >
                                <Ionicons
                                    name="add-circle-outline"
                                    size={16}
                                    color="#eab308"
                                />
                                <Text style={styles.addNewAddressText}>
                                    Add Another Address
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}

                </View>

                {/* Order Summary */}
                <View style={[styles.summaryContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <Text style={[styles.summaryTitle, { color: colors.text }]}>Order Summary</Text>

                    <View style={styles.summaryRow}>
                        <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Subtotal ({productQuantity} items)</Text>
                        <Text style={[styles.summaryValue, { color: colors.text }]}>₹{finalPrice.toFixed(2)}</Text>
                    </View>

                    <View style={styles.summaryRow}>
                        <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Shipping</Text>
                        <Text style={[styles.summaryValue, { color: colors.text }, shippingPrice === 0 && styles.freeShipping]}>
                            {shippingPrice === 0 ? 'Free' : `₹${shippingPrice.toFixed(2)}`}
                        </Text>
                    </View>

                    <View style={styles.summaryRow}>
                        <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Tax (GST 18%)</Text>
                        <Text style={[styles.summaryValue, { color: colors.text }]}>₹{taxPrice}</Text>
                    </View>

                    {isCouponApplied && (
                        <View style={[styles.summaryRow, styles.discountRow]}>
                            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Discount</Text>
                            <Text style={styles.discountValue}>-₹{couponDiscount.toFixed(2)}</Text>
                        </View>
                    )}

                    <View style={[styles.divider, { backgroundColor: colors.border }]} />

                    <View style={[styles.summaryRow, styles.totalRow]}>
                        <Text style={[styles.totalLabel, { color: colors.text }]}>Total Amount</Text>
                        <Text style={[styles.totalValue, { color: colors.text }, isCouponApplied && styles.totalValueCelebration]}>
                            ₹{totalPrice}
                        </Text>
                    </View>
                </View>

                {/* Checkout Button */}
                <TouchableOpacity
                    style={[styles.checkoutButton, isCouponApplied && styles.checkoutButtonCelebration]}
                    activeOpacity={0.8}
                    onPress={handleCheckout}
                >
                    <View style={styles.checkoutLeft}>
                        <Text style={styles.checkoutText}>Proceed to Checkout</Text>
                        <Text style={styles.checkoutSubText}>
                            Total: ₹{totalPrice}
                        </Text>
                    </View>
                    <View style={styles.checkoutRight}>
                        <Ionicons name="arrow-forward" size={24} color="#fff" />
                    </View>
                </TouchableOpacity>

                {/* Security Badge */}
                <View style={styles.securityBadge}>
                    <Ionicons name="shield-checkmark" size={16} color="#eab308" />
                    <Text style={[styles.securityText, { color: colors.textSecondary }]}>
                        Secure transaction • Encrypted payment
                    </Text>
                </View>
            </ScrollView>
            <NotificationModal
                visible={notificationModalVisible}
                onClose={() => setNotificationModalVisible(false)}
                notifications={notifications}
                loading={notificationsLoading}
                onClear={handleClearNotifications}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    scrollContent: {
        paddingBottom: 30,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: "#fff",
        borderBottomWidth: 1,
        borderBottomColor: "#f0f0f0",
    },
    iconButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    notificationBadge: {
        position: 'absolute',
        top: 2,
        right: 2,
        backgroundColor: '#e74c3c',
        borderRadius: 10,
        width: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1,
    },
    badgeText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: "#1a1a2e",
        letterSpacing: 0.5,
    },
    productCard: {
        flexDirection: "row",
        backgroundColor: "#fff",
        marginHorizontal: 16,
        marginTop: 16,
        padding: 16,
        borderRadius: 16,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 4,
        alignItems: "flex-start",
    },
    productCardCelebration: {
        elevation: 8,
    },
    cartItemsContainer: {
        width: '100%',
        gap: 10,
    },
    cartItemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 6,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    cartItemImage: {
        width: 56,
        height: 56,
        borderRadius: 10,
        backgroundColor: '#F3F4F6',
    },
    cartItemContent: {
        flex: 1,
        marginLeft: 10,
    },
    cartItemName: {
        fontSize: 13,
        fontWeight: '600',
        color: '#1a1a2e',
    },
    cartItemMeta: {
        marginTop: 2,
        fontSize: 12,
        color: '#6B7280',
    },
    cartItemPrice: {
        marginTop: 4,
        fontSize: 13,
        fontWeight: '700',
        color: '#eab308',
    },
    productImage: {
        width: 100,
        height: 100,
        borderRadius: 12,
        backgroundColor: '#f0f0f0',
    },
    productDetails: {
        flex: 1,
        marginLeft: 14,
        gap: 6,
    },
    productName: {
        fontSize: 16,
        fontWeight: "600",
        color: "#1a1a2e",
        lineHeight: 22,
        flexShrink: 1,
    },
    priceContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 2,
    },
    currencySymbol: {
        fontSize: 16,
        fontWeight: "700",
        color: "#eab308",
    },
    productPrice: {
        fontSize: 18,
        fontWeight: "700",
        color: "#eab308",
    },
    quantityContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 4,
        gap: 0,
    },
    quantityButton: {
        backgroundColor: "#eab308",
        width: 32,
        height: 32,
        borderRadius: 8,
        justifyContent: "center",
        alignItems: "center",
    },
    quantityDisplay: {
        minWidth: 40,
        alignItems: "center",
        justifyContent: "center",
    },
    quantityText: {
        fontSize: 18,
        fontWeight: "600",
        color: "#1a1a2e",
        paddingHorizontal: 12,
    },
    actionButtons: {
        alignItems: "center",
        gap: 12,
        marginLeft: 8,
    },
    iconActionButton: {
        padding: 6,
    },
    couponContainer: {
        backgroundColor: "#fff",
        marginHorizontal: 16,
        marginTop: 16,
        padding: 16,
        borderRadius: 16,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
    },
    couponContainerSuccess: {
        borderWidth: 2,
        borderColor: '#eab308',
        backgroundColor: '#f0fff4',
    },
    couponInputWrapper: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#f8f9fa",
        borderRadius: 12,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: "#e0e0e0",
    },
    couponInput: {
        flex: 1,
        paddingVertical: 12,
        paddingHorizontal: 10,
        fontSize: 14,
        color: "#1a1a2e",
    },
    applyButton: {
        backgroundColor: "#eab308",
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 8,
    },
    applyButtonText: {
        color: "#fff",
        fontWeight: "600",
        fontSize: 14,
    },
    removeCouponButton: {
        backgroundColor: "#fee",
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 8,
    },
    removeCouponText: {
        color: "#e74c3c",
        fontWeight: "600",
        fontSize: 13,
    },
    couponApplied: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 10,
        padding: 8,
        backgroundColor: "#e8f8f0",
        borderRadius: 8,
    },
    couponAppliedText: {
        marginLeft: 6,
        fontSize: 13,
        color: "#eab308",
        fontWeight: "500",
    },
    summaryContainer: {
        backgroundColor: "#fff",
        marginHorizontal: 16,
        marginTop: 16,
        padding: 20,
        borderRadius: 16,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
    },
    summaryTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#1a1a2e",
        marginBottom: 16,
    },
    summaryRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 8,
    },
    summaryLabel: {
        fontSize: 14,
        color: "#666",
        fontWeight: "400",
    },
    summaryValue: {
        fontSize: 14,
        color: "#1a1a2e",
        fontWeight: "500",
    },
    freeShipping: {
        color: "#eab308",
        fontWeight: "600",
    },
    discountValue: {
        fontSize: 14,
        color: "#e74c3c",
        fontWeight: "600",
    },
    divider: {
        height: 1,
        backgroundColor: "#f0f0f0",
        marginVertical: 12,
    },
    totalRow: {
        paddingVertical: 4,
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: "700",
        color: "#1a1a2e",
    },
    totalValue: {
        fontSize: 20,
        fontWeight: "800",
        color: "#eab308",
    },
    totalValueCelebration: {
        color: "black",
        fontSize: 24,

    },
    checkoutButton: {
        backgroundColor: "#eab308",
        marginHorizontal: 16,
        marginTop: 20,
        paddingVertical: 16,
        paddingHorizontal: 20,
        borderRadius: 14,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        shadowColor: "#eab308",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    checkoutButtonCelebration: {
        backgroundColor: "#FFD93D",
        shadowColor: "#FFD93D",
        shadowOpacity: 0.5,
        shadowRadius: 12,
        elevation: 10,
    },
    checkoutLeft: {
        flex: 1,
    },
    checkoutRight: {
        marginLeft: 12,
    },
    checkoutText: {
        color: "#fff",
        fontSize: 18,
        fontWeight: "700",
        letterSpacing: 0.5,
    },
    checkoutSubText: {
        color: "rgba(255,255,255,0.8)",
        fontSize: 13,
        marginTop: 2,
        fontWeight: "500",
    },
    securityBadge: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        marginTop: 16,
        padding: 12,
        gap: 6,
    },
    securityText: {
        fontSize: 13,
        color: "#666",
        fontWeight: "500",
    },
    // Celebration Styles
    celebrationFlash: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#FFD93D',
        opacity: 0.2,
    },
    celebrationTextContainer: {
        position: 'absolute',
        top: '40%',
        left: 0,
        right: 0,
        alignItems: 'center',
        zIndex: 1000,
    },
    celebrationEmoji: {
        fontSize: 60,
        marginBottom: 10,
    },
    celebrationText: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#FFD93D',
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 2, height: 2 },
        textShadowRadius: 8,
        backgroundColor: 'rgba(0,0,0,0.7)',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 16,
        overflow: 'hidden',
    },
    celebrationSubText: {
        fontSize: 18,
        color: '#fff',
        marginTop: 8,
        fontWeight: '600',
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 4,
        backgroundColor: 'rgba(0,0,0,0.5)',
        paddingHorizontal: 16,
        paddingVertical: 6,
        borderRadius: 8,
    },
    confettiPiece: {
        position: 'absolute',
        borderRadius: 2,
        transform: [{ rotate: '0deg' }],
        zIndex: 999,
    },
    fireworkParticle: {
        position: 'absolute',
        borderRadius: 50,
        zIndex: 999,
        shadowColor: '#fff',
        shadowOffset: { width: 0, height: 0 },
        shadowRadius: 5,
        elevation: 5,
    },
    sparkle: {
        position: 'absolute',
        borderRadius: 50,
        zIndex: 999,
        shadowColor: '#fff',
        shadowOffset: { width: 0, height: 0 },
        shadowRadius: 6,
        elevation: 6,
    },
    addressContainer: {
        backgroundColor: "#fff",
        marginHorizontal: 16,
        marginTop: 18,
        borderRadius: 16,
        padding: 18,
        elevation: 3,
    },
    addressCard: {
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        padding: 12,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
    },
    selectedAddressCard: {
        borderColor: '#eab308',
        backgroundColor: '#FFF8E6',
    },
    addressCardContent: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    addressRadioWrapper: {
        marginRight: 10,
        marginTop: 2,
    },
    addressRadioOuter: {
        width: 18,
        height: 18,
        borderRadius: 9,
        borderWidth: 2,
        borderColor: '#D1D5DB',
        justifyContent: 'center',
        alignItems: 'center',
    },
    addressRadioOuterSelected: {
        borderColor: '#eab308',
    },
    addressRadioInner: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#eab308',
    },
    addressInfoContent: {
        flex: 1,
    },
    editAddressButton: {
        padding: 4,
        marginLeft: 8,
    },

    addressHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 15,
    },

    addressTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#111827",
    },

    manageText: {
        color: "#eab308",
        fontWeight: "600",
    },

    emptyContainer: {
        alignItems: "center",
        paddingVertical: 25,
    },

    emptyTitle: {
        fontSize: 18,
        fontWeight: "700",
        marginTop: 10,
        color: "#111827",
    },

    emptySubtitle: {
        marginTop: 6,
        color: "#6B7280",
        textAlign: "center",
        lineHeight: 20,
    },

    addButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#eab308",
        paddingHorizontal: 22,
        paddingVertical: 12,
        borderRadius: 10,
        marginTop: 20,
    },

    addButtonText: {
        color: "#fff",
        fontWeight: "600",
        marginLeft: 6,
    },

    typeContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 8,
    },

    typeText: {
        marginLeft: 6,
        color: "#eab308",
        fontWeight: "600",
    },

    name: {
        fontSize: 16,
        fontWeight: "700",
        color: "#111827",
    },

    mobile: {
        color: "#6B7280",
        marginTop: 4,
    },

    address: {
        color: "#6B7280",
        marginTop: 4,
        lineHeight: 20,
    },
    addNewAddressButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#FFF8E1",
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 8,
        marginTop: 16,
        borderWidth: 1,
        borderColor: "#eab308",
    },
    addNewAddressText: {
        color: "#eab308",
        fontWeight: "600",
        marginLeft: 6,
        fontSize: 14,
    },
    modalOverlay: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(17, 24, 39, 0.45)",
        paddingHorizontal: 24,
    },
    modalCard: {
        width: "100%",
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: "#111827",
        marginBottom: 8,
    },
    modalSubtitle: {
        fontSize: 14,
        color: "#6B7280",
        marginBottom: 16,
    },
    modalInput: {
        borderWidth: 1,
        borderColor: "#D1D5DB",
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 10,
        fontSize: 16,
        marginBottom: 16,
    },
    disabledInput: {
        backgroundColor: "#F3F4F6",
        color: "#6B7280",
    },
    modalActions: {
        flexDirection: "row",
        justifyContent: "flex-end",
        gap: 12,
    },
    modalSecondaryButton: {
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 10,
        backgroundColor: "#F3F4F6",
    },
    modalSecondaryButtonText: {
        color: "#374151",
        fontWeight: "600",
    },
    modalPrimaryButton: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 10,
        backgroundColor: "#eab308",
    },
    modalPrimaryButtonText: {
        color: "#FFFFFF",
        fontWeight: "600",
    },
});
