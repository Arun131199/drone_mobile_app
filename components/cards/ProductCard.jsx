import {
    Text,
    View,
    StyleSheet,
    Image,
    TouchableOpacity,
    Dimensions,
    Animated
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRef, useState, useEffect } from "react";
import { LinearGradient } from 'expo-linear-gradient';
import { useDispatch, useSelector } from "react-redux";
import { toggleWishlist  } from "../../redux/wishlistSlice";
import { useTheme } from "../../contexts/ThemeContext";

const { width } = Dimensions.get('window');

export default function ProductCard({
    productName,
    category,
    price,
    rating,
    primaryImage,
    description,
    keyFeature = [],
    slug,
    onPress,
    featured = false,
    compact = false,
    item,
}) {
    const userId = useSelector((state) => state.auth.user?.id);
    const [isPressed, setIsPressed] = useState(false);
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const dispatch = useDispatch();
    const wishlistItems = useSelector((state) => state.wishlist.items);
    const isFavorite = wishlistItems.some((wishlistItem) => wishlistItem.id === item?.id && wishlistItem.type === "product");
    const { isDark, colors } = useTheme();

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true,
            }),
            Animated.spring(slideAnim, {
                toValue: 0,
                tension: 50,
                friction: 8,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    const handlePressIn = () => {
        setIsPressed(true);
        Animated.spring(scaleAnim, {
            toValue: 0.97,
            tension: 200,
            friction: 7,
            useNativeDriver: true,
        }).start();
    };

    const handlePressOut = () => {
        setIsPressed(false);
        Animated.spring(scaleAnim, {
            toValue: 1,
            tension: 200,
            friction: 7,
            useNativeDriver: true,
        }).start();
    };

    const handleWishlistToggle = () => {
        if (!userId || !item?.id) return;
        dispatch(toggleWishlist({ userId, itemId: item.id, itemType: "product" }));
    };

    const renderStars = () => {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        const starSize = compact ? 11 : 13;

        for (let i = 0; i < fullStars; i++) {
            stars.push(
                <Ionicons key={`star-${i}`} name="star" size={starSize} color="#FBBF24" />
            );
        }

        if (hasHalfStar) {
            stars.push(
                <Ionicons key="half-star" name="star-half" size={starSize} color="#FBBF24" />
            );
        }

        const remainingStars = 5 - stars.length;
        for (let i = 0; i < remainingStars; i++) {
            stars.push(
                <Ionicons key={`empty-star-${i}`} name="star-outline" size={starSize} color="#D1D5DB" />
            );
        }

        return stars;
    };

    const getFeatureIcon = (title) => {
        const iconMap = {
            'Tank Capacity': 'water-outline',
            'Flight Time': 'time-outline',
            'Coverage': 'map-outline',
            'Obstacle Avoidance': 'shield-outline',
            'Resolution': 'camera-outline',
            'Endurance': 'battery-charging-outline',
            'Operating Range': 'radio-outline',
            'Max Flight': 'time-outline',
            'Load': 'cube-outline',
            'Camera': 'camera-outline',
            'Payload': 'cube-outline',
            'Transmission': 'wifi-outline',
            'Resistance': 'water-outline',
        };
        return iconMap[title] || 'options-outline';
    };

    const getCategoryColor = (category) => {
        const colorMap = {
            'Agriculture Drone': '#10B981',
            'Nano': '#eab308',
            'SURVEILLANCE': '#8B5CF6',
            'FPV': '#EF4444',
            'Defence': '#F59E0B',
            'Cargo': '#EC4899',
        };
        return colorMap[category] || '#6B7280';
    };

    const cardWidth = compact ? width - 200 : width - 32;
    const imageHeight = compact ? 130 : 200;
    const fontSize = compact ? 14 : 16;
    const catColor = getCategoryColor(category);

    return (
        <Animated.View
            style={[
                styles.cardWrapper,
                {
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
                    width: cardWidth,
                    marginHorizontal: compact ? 8 : 16,
                },
            ]}
        >
            <TouchableOpacity
                activeOpacity={0.9}
                onPress={onPress}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                style={styles.touchable}
            >
                <View style={[
                    styles.card,
                    {
                        backgroundColor: colors.card,
                        borderColor: featured ? '#eab308' : (isDark ? 'rgba(255,255,255,0.06)' : '#EEF2FF'),
                    },
                    featured && styles.featuredCard,
                ]}>
                    {/* Category Badge */}
                    <View style={[styles.categoryBadge, { backgroundColor: catColor }]}>
                        <View style={styles.categoryDot} />
                        <Text style={styles.categoryText}>{category}</Text>
                    </View>

                    {/* Featured Badge */}
                    {featured && (
                        <View style={styles.featuredBadge}>
                            <LinearGradient
                                colors={['#F59E0B', '#FBBF24']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.featuredBadgeGradient}
                            >
                                <Ionicons name="star" size={10} color="#FFFFFF" />
                                <Text style={styles.featuredBadgeText}>Featured</Text>
                            </LinearGradient>
                        </View>
                    )}

                    {/* IMAGE */}
                    <View style={[
                        styles.imageContainer,
                        { height: imageHeight, backgroundColor: isDark ? '#0F172A' : '#F1F5F9' }
                    ]}>
                        <Image
                            source={typeof primaryImage === "string" ? { uri: primaryImage } : primaryImage}
                            style={styles.image}
                            resizeMode="cover"
                        />
                        <LinearGradient
                            colors={['transparent', 'rgba(0,0,0,0.25)']}
                            style={styles.imageOverlay}
                        />
                    </View>

                    {/* CONTENT */}
                    <View style={styles.contentContainer}>
                        {/* 1. Product Name */}
                        <Text
                            style={[styles.productName, { fontSize: fontSize, color: colors.text }]}
                            numberOfLines={1}
                        >
                            {productName}
                        </Text>

                        {/* 2. Price (₹) + Rating (4.5★) */}
                        <View style={styles.priceRatingRow}>
                            <View style={styles.priceContainer}>
                                <Text style={styles.currency}>₹</Text>
                                <Text style={styles.price}>{price}</Text>
                            </View>

                            <View style={[
                                styles.ratingPill,
                                { backgroundColor: isDark ? 'rgba(251,191,36,0.15)' : '#FEF9C3' }
                            ]}>
                                <Text style={styles.ratingValue}>{rating}</Text>
                                <Ionicons name="star" size={12} color="#F59E0B" />
                            </View>
                        </View>

                        {/* 3. Buttons */}
                        <View style={styles.actionContainer}>
                            <TouchableOpacity
                                style={[
                                    styles.detailsButton,
                                    { backgroundColor: isDark ? 'rgba(234,179,8,0.15)' : '#FEF9C3' },
                                    compact && styles.compactButton
                                ]}
                                activeOpacity={0.85}
                            >
                                <Text style={[styles.detailsButtonText, { fontSize: compact ? 12 : 13 }]}>
                                    {compact ? 'View' : 'View Details'}
                                </Text>
                                <Ionicons name="arrow-forward" size={compact ? 13 : 15} color="#a16207" />
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[
                                    styles.wishlistButton,
                                    {
                                        backgroundColor: isFavorite
                                            ? '#FEE2E2'
                                            : (isDark ? 'rgba(239,68,68,0.1)' : '#FFF1F2'),
                                        borderColor: isFavorite ? '#FCA5A5' : (isDark ? 'rgba(239,68,68,0.2)' : '#FECDD3'),
                                    },
                                    compact && styles.compactWishlist
                                ]}
                                activeOpacity={0.85}
                                onPress={handleWishlistToggle}
                            >
                                <Ionicons
                                    name={isFavorite ? "heart" : "heart-outline"}
                                    size={compact ? 18 : 20}
                                    color="#EF4444"
                                />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    cardWrapper: {
        marginVertical: 8,
    },

    touchable: {
        borderRadius: 20,
    },

    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        overflow: 'hidden',
        shadowColor: '#0F172A',
        shadowOpacity: 0.1,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 10 },
        elevation: 8,
        borderWidth: 1,
        borderColor: '#EEF2FF',
    },

    featuredCard: {
        borderWidth: 2,
        borderColor: '#eab308',
        shadowColor: '#eab308',
        shadowOpacity: 0.22,
        shadowRadius: 22,
    },

    /* Category badge */
    categoryBadge: {
        position: 'absolute',
        top: 12,
        left: 12,
        zIndex: 10,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 20,
        gap: 5,
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
        elevation: 4,
    },
    categoryDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#FFFFFF',
    },
    categoryText: {
        color: '#FFFFFF',
        fontSize: 9,
        fontWeight: '800',
        textTransform: 'uppercase',
        letterSpacing: 0.4,
    },

    /* Featured badge */
    featuredBadge: {
        position: 'absolute',
        top: 12,
        right: 12,
        zIndex: 10,
        borderRadius: 20,
        overflow: 'hidden',
        shadowColor: '#F59E0B',
        shadowOpacity: 0.35,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
        elevation: 4,
    },
    featuredBadgeGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 9,
        paddingVertical: 5,
    },
    featuredBadgeText: {
        color: '#FFFFFF',
        fontSize: 9,
        fontWeight: '800',
        letterSpacing: 0.3,
    },

    /* Image */
    imageContainer: {
        position: 'relative',
        overflow: 'hidden',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    imageOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '35%',
    },

    /* Content */
    contentContainer: {
        padding: 14,
    },

    /* 1. Name */
    productName: {
        fontWeight: '800',
        color: '#1F2937',
        lineHeight: 20,
        letterSpacing: -0.2,
        marginBottom: 10,
    },

    /* 2. Price + Rating row */
    priceRatingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 14,
    },
    priceContainer: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: 2,
    },
    currency: {
        fontSize: 15,
        fontWeight: '800',
        color: '#eab308',
    },
    price: {
        fontSize: 16,
        fontWeight: '900',
        color: '#eab308',
        letterSpacing: -0.4,
    },

    ratingPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 9,
        paddingVertical: 5,
        borderRadius: 8,
    },
    ratingValue: {
        fontSize: 13,
        fontWeight: '800',
        color: '#a16207',
    },

    /* 3. Buttons */
    actionContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 10,
    },
    detailsButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 11,
        paddingHorizontal: 14,
        borderRadius: 12,
        gap: 6,
    },
    compactButton: {
        paddingVertical: 8,
        paddingHorizontal: 10,
        borderRadius: 10,
    },
    detailsButtonText: {
        color: '#a16207',
        fontWeight: '800',
        letterSpacing: 0.1,
    },
    wishlistButton: {
        width: 42,
        height: 42,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1.5,
    },
    compactWishlist: {
        width: 34,
        height: 34,
        borderRadius: 10,
    },
});