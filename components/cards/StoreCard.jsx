import { Ionicons } from "@expo/vector-icons";
import {
    Image,
    Text,
    TouchableOpacity,
    View,
    StyleSheet,
    Dimensions,
    Animated,
    TouchableWithoutFeedback
} from "react-native";
import { useState, useRef, useEffect } from "react";

const { width } = Dimensions.get('window');
// Calculate card width for 2 columns - Amazon style
const cardWidth = (width - 90 - 55) / 2; // 90 = padding (45*2), 12 = gap

// Rating Stars Component - Simplified
const RatingStars = ({ rating, size = 12 }) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return (
        <View style={styles.ratingContainer}>
            {[...Array(fullStars)].map((_, i) => (
                <Ionicons key={`full-${i}`} name="star" size={size} color="#F59E0B" />
            ))}
            {hasHalfStar && (
                <Ionicons name="star-half" size={size} color="#F59E0B" />
            )}
            {[...Array(emptyStars)].map((_, i) => (
                <Ionicons key={`empty-${i}`} name="star-outline" size={size} color="#D1D5DB" />
            ))}
            <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
        </View>
    );
};

export default function StoreCard({
    image,
    name,
    price,
    onAddCard,
    ratings,
    onBuy,
    discount,
    originalPrice,
    isFavorite: initialFavorite = false,
    onFavorite,
    index = 0,
    inStock = true,
    onPress,
    style = {},
}) {
    const [isFavorite, setIsFavorite] = useState(initialFavorite);
    const [imageError, setImageError] = useState(false);

    const scaleAnim = useRef(new Animated.Value(0.95)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 300,
                delay: index * 50,
                useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 8,
                tension: 40,
                delay: index * 50,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    const toggleFavorite = () => {
        setIsFavorite(!isFavorite);
        onFavorite?.(!isFavorite);
    };

    const formatPrice = (price) => {
        return `₹${Number(price).toFixed(2)}`;
    };

    const discountPercent = originalPrice && originalPrice > price
        ? Math.round(((originalPrice - price) / originalPrice) * 100)
        : discount || 0;

    const handleAddToCart = () => {
        if (inStock) {
            onAddCard?.();
        }
    };

    const getImageSource = () => {
        if (!image) return null;
        if (typeof image === 'string') {
            return { uri: image };
        }
        return image;
    };

    return (
        <TouchableWithoutFeedback onPress={onPress}>
            <Animated.View
                style={[
                    styles.card,
                    {
                        opacity: fadeAnim,
                        transform: [{ scale: scaleAnim }],
                    },
                    style
                ]}
            >
                <View style={styles.imageContainer}>
                    {image && !imageError ? (
                        <Image
                            source={getImageSource()}
                            style={styles.image}
                            resizeMode="contain" // contain instead of cover for better display
                            onError={() => setImageError(true)}
                        />
                    ) : (
                        <View style={styles.imagePlaceholder}>
                            <Ionicons name="image-outline" size={30} color="#D1D5DB" />
                        </View>
                    )}

                    {/* Discount Badge - Small */}
                    {discountPercent > 0 && (
                        <View style={styles.discountBadge}>
                            <Text style={styles.discountText}>{discountPercent}% OFF</Text>
                        </View>
                    )}

                    {/* Favorite Button - Small */}
                    <TouchableOpacity
                        style={styles.favoriteButton}
                        onPress={toggleFavorite}
                        activeOpacity={0.7}
                    >
                        <Ionicons
                            name={isFavorite ? 'heart' : 'heart-outline'}
                            size={16}
                            color={isFavorite ? '#EF4444' : '#FFFFFF'}
                        />
                    </TouchableOpacity>
                </View>

                {/* Content - Compact Amazon Style */}
                <View style={styles.content}>
                    {/* Product Name - Single line with ellipsis */}
                    <Text style={styles.name} numberOfLines={2}>
                        {name || 'Product Name'}
                    </Text>

                    {/* Ratings - Small */}
                    {ratings ? (
                        <RatingStars rating={ratings} size={10} />
                    ) : null}

                    {/* Price - Bold and prominent */}
                    <View style={styles.priceContainer}>
                        <Text style={styles.price}>{formatPrice(price)}</Text>
                        {originalPrice && originalPrice > price && (
                            <Text style={styles.originalPrice}>
                                {formatPrice(originalPrice)}
                            </Text>
                        )}
                    </View>

                    {/* Buttons - Full width, stacked style */}
                    <View style={styles.actions}>
                        <TouchableOpacity
                            style={[
                                styles.cartButton,
                                !inStock && styles.cartButtonDisabled,
                            ]}
                            onPress={handleAddToCart}
                            activeOpacity={0.7}
                            disabled={!inStock}
                        >
                            <Ionicons
                                name="cart-outline"
                                size={13}
                                color="#FFFFFF"
                            />
                            <Text style={styles.cartButtonText}>Add</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.buyButton,
                                !inStock && styles.buyButtonDisabled,
                            ]}
                            onPress={onBuy}
                            activeOpacity={0.7}
                            disabled={!inStock}
                        >
                            <Text style={styles.buyButtonText}>Buy Now</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Animated.View>
        </TouchableWithoutFeedback>
    );
}

const styles = StyleSheet.create({
    card: {
        width: cardWidth,
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
        overflow: 'hidden',
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#F0F0F5',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 3,
        elevation: 1,
    },
    imageContainer: {
        width: '100%',
        height: cardWidth * 0.8, // Smaller image height
        backgroundColor: '#FAFAFA',
        position: 'relative',
        padding: 8,
    },
    image: {
        width: '100%',
        height: '100%',
    },
    imagePlaceholder: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FAFAFA',
    },
    discountBadge: {
        position: 'absolute',
        top: 4,
        left: 4,
        backgroundColor: '#EF4444',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 3,
    },
    discountText: {
        fontSize: 8,
        color: '#FFFFFF',
        fontWeight: '700',
    },
    favoriteButton: {
        position: 'absolute',
        top: 4,
        right: 4,
        backgroundColor: 'rgba(0,0,0,0.3)',
        width: 26,
        height: 26,
        borderRadius: 13,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        padding: 8,
        paddingTop: 6,
    },
    name: {
        fontSize: 12,
        fontWeight: '500',
        color: '#1F2937',
        marginBottom: 3,
        height: 32,
        lineHeight: 16,
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 3,
        gap: 1,
    },
    ratingText: {
        fontSize: 9,
        color: '#6B7280',
        marginLeft: 3,
        fontWeight: '500',
    },
    priceContainer: {
        marginBottom: 6,
        marginTop: 2,
    },
    price: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1F2937',
    },
    originalPrice: {
        fontSize: 10,
        color: '#9CA3AF',
        textDecorationLine: 'line-through',
        marginLeft: 4,
    },
    actions: {
        flexDirection: 'column',
        gap: 5,
    },
    cartButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
        backgroundColor: '#eab308', 
        paddingVertical: 6,
        borderRadius: 4,
        minHeight: 30,
    },
    cartButtonDisabled: {
        backgroundColor: '#D1D5DB',
    },
    cartButtonText: {
        fontSize: 11,
        color: '#FFFFFF',
        fontWeight: '600',
    },
    buyButton: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 6,
        borderRadius: 4,
        backgroundColor: '#10B981',
        minHeight: 30,
    },
    buyButtonDisabled: {
        backgroundColor: '#D1D5DB',
    },
    buyButtonText: {
        fontSize: 11,
        color: '#FFFFFF',
        fontWeight: '600',
    },
});