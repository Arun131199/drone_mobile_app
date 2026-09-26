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
import { toggleWishlistItem } from "../../redux/wishlistSlice";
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
        if (item) {
            dispatch(toggleWishlistItem({ ...item, type: "product" }));
        }
    };

    const renderStars = () => {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        const starSize = compact ? 12 : 14;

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
    const imageHeight = compact ? 120 : 180;
    const paddingSize = compact ? 12 : 16;
    const fontSize = compact ? 14 : 18;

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
                <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }, featured && styles.featuredCard]}>
                    {/* Category Badge */}
                    <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(category) }]}>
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
                                <Text style={styles.featuredBadgeText}>⭐</Text>
                            </LinearGradient>
                        </View>
                    )}

                    {/* Product Image */}
                    <View style={[styles.imageContainer, { height: imageHeight, backgroundColor: isDark ? '#0F172A' : '#F8FAFC' }]}>
                        <Image source={typeof primaryImage === "string" ? { uri: primaryImage } : primaryImage} style={styles.image} resizeMode="cover" />
                        <LinearGradient
                            colors={['transparent', 'rgba(0,0,0,0.3)']}
                            style={styles.imageOverlay}
                        />
                    </View>

                    {/* Content */}
                    <View style={[styles.contentContainer, { padding: paddingSize }]}>
                        {/* Product Name & Price */}
                        <View style={styles.headerRow}>
                            <View style={styles.nameContainer}>
                                <Text style={[styles.productName, { fontSize: fontSize, color: colors.text }]} numberOfLines={1}>
                                    {productName}
                                </Text>
                                {!compact && (
                                    <Text style={[styles.slug, { color: colors.textSecondary }]}>{slug}</Text>
                                )}
                            </View>
                            <View style={styles.priceContainer}>
                                {!compact && (
                                    <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>Price</Text>
                                )}
                                <Text style={[styles.price, { fontSize: compact ? 16 : 18 }]}>
                                    {price}
                                </Text>
                            </View>
                        </View>

                        {/* Rating */}
                        <View style={styles.ratingContainer}>
                            <View style={styles.starsContainer}>
                                {renderStars()}
                            </View>
                            <Text style={[styles.ratingText, { fontSize: compact ? 12 : 13, color: colors.text }]}>
                                {rating}
                            </Text>
                        </View>

                        {/* Description - Hide in compact mode */}
                        {!compact && description && (
                            <Text style={[styles.description, { color: colors.textSecondary }]} numberOfLines={2}>
                                {description}
                            </Text>
                        )}

                        {/* Key Features - Show fewer in compact mode */}
                        {keyFeature && keyFeature.length > 0 && (
                            <View style={[styles.featuresContainer, { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : '#F8FAFC' }, compact && styles.compactFeatures]}>
                                {!compact && (
                                    <Text style={[styles.featuresTitle, { color: colors.textSecondary }]}>Key Features</Text>
                                )}
                                <View style={styles.featuresGrid}>
                                    {(compact ? keyFeature.slice(0, 2) : keyFeature.slice(0, 3)).map((feature) => (
                                        <View key={feature.id} style={[styles.featureItem, { backgroundColor: colors.card }, compact && styles.compactFeatureItem]}>
                                            <View style={[styles.featureIconContainer, { backgroundColor: isDark ? 'rgba(234,179,8,0.15)' : '#EEF2FF' }, compact && styles.compactIcon]}>
                                                <Ionicons
                                                    name={getFeatureIcon(feature.title)}
                                                    size={compact ? 12 : 16}
                                                    color="#eab308"
                                                />
                                            </View>
                                            <View style={styles.featureTextContainer}>
                                                {!compact && (
                                                    <Text style={[styles.featureTitle, { color: colors.textSecondary }]} numberOfLines={1}>
                                                        {feature.title}
                                                    </Text>
                                                )}
                                                <Text style={[styles.featureValue, { fontSize: compact ? 9 : 10, color: colors.text }]} numberOfLines={1}>
                                                    {feature.value}
                                                </Text>
                                            </View>
                                        </View>
                                    ))}
                                </View>
                            </View>
                        )}

                        {/* Action Buttons */}
                        <View style={styles.actionContainer}>
                            <TouchableOpacity
                                style={[styles.detailsButton, { backgroundColor: isDark ? 'rgba(234,179,8,0.12)' : '#EEF2FF' }, compact && styles.compactButton]}
                                activeOpacity={0.8}
                            >
                                <Text style={[styles.detailsButtonText, { fontSize: compact ? 12 : 14 }]}>
                                    {compact ? 'View' : 'View Details'}
                                </Text>
                                <Ionicons name="arrow-forward" size={compact ? 14 : 18} color="#eab308" />
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.wishlistButton, { backgroundColor: isDark ? 'rgba(239,68,68,0.12)' : '#FEF2F2', borderColor: isDark ? 'rgba(239,68,68,0.25)' : '#FEE2E2' }, compact && styles.compactWishlist]}
                                activeOpacity={0.8}
                                onPress={handleWishlistToggle}
                            >
                                <Ionicons name={isFavorite ? "heart" : "heart-outline"} size={compact ? 18 : 22} color="#EF4444" />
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
        borderRadius: 16,
    },

    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowRadius: 15,
        shadowOffset: {
            width: 0,
            height: 8,
        },
        elevation: 6,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },

    featuredCard: {
        borderWidth: 2,
        borderColor: '#eab308',
        shadowOpacity: 0.15,
        shadowRadius: 20,
    },

    categoryBadge: {
        position: 'absolute',
        top: 8,
        left: 8,
        zIndex: 10,
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 10,
        shadowColor: '#000',
        shadowOpacity: 0.15,
        shadowRadius: 6,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        elevation: 3,
    },

    categoryText: {
        color: '#FFFFFF',
        fontSize: 9,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.3,
    },

    featuredBadge: {
        position: 'absolute',
        top: 8,
        right: 8,
        zIndex: 10,
        borderRadius: 10,
        overflow: 'hidden',
    },

    featuredBadgeGradient: {
        paddingHorizontal: 8,
        paddingVertical: 3,
    },

    featuredBadgeText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '700',
    },

    imageContainer: {
        backgroundColor: '#F8FAFC',
        position: 'relative',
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
        height: '25%',
    },

    contentContainer: {
        padding: 14,
    },

    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 6,
    },

    nameContainer: {
        flex: 1,
        marginRight: 10,
    },

    productName: {
        fontWeight: '700',
        color: '#1F2937',
        lineHeight: 20,
    },

    slug: {
        fontSize: 10,
        color: '#9CA3AF',
        fontWeight: '500',
        marginTop: 1,
    },

    priceContainer: {
        alignItems: 'flex-end',
    },

    priceLabel: {
        fontSize: 9,
        color: '#9CA3AF',
        fontWeight: '500',
    },

    price: {
        fontWeight: '800',
        color: '#eab308',
    },

    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginBottom: 6,
    },

    starsContainer: {
        flexDirection: 'row',
        gap: 1,
    },

    ratingText: {
        fontWeight: '600',
        color: '#1F2937',
    },

    description: {
        fontSize: 12,
        color: '#6B7280',
        lineHeight: 16,
        marginBottom: 10,
    },

    featuresContainer: {
        marginBottom: 10,
        backgroundColor: '#F8FAFC',
        borderRadius: 10,
        padding: 10,
    },

    compactFeatures: {
        padding: 6,
        marginBottom: 8,
    },

    featuresTitle: {
        fontSize: 10,
        fontWeight: '600',
        color: '#6B7280',
        textTransform: 'uppercase',
        letterSpacing: 0.3,
        marginBottom: 6,
    },

    featuresGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
    },

    featureItem: {
        flex: 1,
        minWidth: '30%',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#FFFFFF',
        borderRadius: 6,
        paddingHorizontal: 6,
        paddingVertical: 4,
        shadowColor: '#000',
        shadowOpacity: 0.02,
        shadowRadius: 3,
        shadowOffset: {
            width: 0,
            height: 1,
        },
        elevation: 1,
    },

    compactFeatureItem: {
        paddingHorizontal: 4,
        paddingVertical: 3,
        minWidth: '45%',
    },

    featureIconContainer: {
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: '#EEF2FF',
        justifyContent: 'center',
        alignItems: 'center',
    },

    compactIcon: {
        width: 18,
        height: 18,
        borderRadius: 9,
    },

    featureTextContainer: {
        flex: 1,
    },

    featureTitle: {
        fontSize: 8,
        color: '#9CA3AF',
        fontWeight: '500',
    },

    featureValue: {
        fontWeight: '600',
        color: '#1F2937',
    },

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
        backgroundColor: '#EEF2FF',
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 10,
        gap: 4,
    },

    compactButton: {
        paddingVertical: 6,
        paddingHorizontal: 10,
        borderRadius: 8,
    },

    detailsButtonText: {
        color: '#eab308',
        fontWeight: '600',
    },

    wishlistButton: {
        width: 38,
        height: 38,
        borderRadius: 10,
        backgroundColor: '#FEF2F2',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#FEE2E2',
    },

    compactWishlist: {
        width: 32,
        height: 32,
        borderRadius: 8,
    },
});