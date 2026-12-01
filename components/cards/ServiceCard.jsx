import { View, Text, StyleSheet, TouchableOpacity, Image, Animated } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toggleWishlist } from "../../redux/wishlistSlice";
import { useTheme } from "../../contexts/ThemeContext";

export default function ServiceCard({
    title,
    image,
    onPress,
    bgColor,
    buttonColor,
    description,
    rating = 4.5,
    reviewCount = 128,
    price,
    item,
}) {
    const [isPressed, setIsPressed] = useState(false);
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const buttonScaleAnim = useRef(new Animated.Value(1)).current;
    const dispatch = useDispatch();
    const userId = useSelector((state) => state.auth.user?.id)
    const wishlistItems = useSelector((state) => state.wishlist.items);
    const isFavorite = wishlistItems.some((wishlistItem) => wishlistItem.id === item?.id && wishlistItem.type === "service");
    const { isDark, colors } = useTheme();

    const handlePressIn = () => {
        setIsPressed(true);
        Animated.spring(scaleAnim, {
            toValue: 0.97,
            useNativeDriver: true,
            speed: 50,
        }).start();
    };

    const handlePressOut = () => {
        setIsPressed(false);
        Animated.spring(scaleAnim, {
            toValue: 1,
            useNativeDriver: true,
            speed: 50,
        }).start();
    };

    const handleButtonPressIn = () => {
        Animated.spring(buttonScaleAnim, {
            toValue: 0.95,
            useNativeDriver: true,
            speed: 50,
        }).start();
    };

    const handleButtonPressOut = () => {
        Animated.spring(buttonScaleAnim, {
            toValue: 1,
            useNativeDriver: true,
            speed: 50,
        }).start();
    };

    const handleWishlistToggle = () => {
        if (!userId || !item?.id) return;
        dispatch(
            toggleWishlist({
                userId,
                itemId: item.id,
                itemType: "service",
            })
        );
    };

    return (
        <Animated.View
            style={[
                styles.card,
                { backgroundColor: colors.card, borderColor: colors.border },
                { transform: [{ scale: scaleAnim }] },
                isPressed && styles.cardPressed
            ]}
        >
            {/* Decorative gradient overlay */}
            <View style={[styles.gradientOverlay, { backgroundColor: bgColor + '15' }]} />

            {/* Image Circle with glow effect */}
            <View style={[styles.circleWrapper, { backgroundColor: bgColor + '20' }]}>
                <View style={[styles.circle, { backgroundColor: bgColor }]}>
                    <Image source={typeof image === "string" ? { uri: image } : image} style={styles.image} resizeMode="contain" />
                </View>
            </View>

            {/* Rating Badge */}
            <View style={[styles.ratingBadge, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#F8F9FA', borderColor: colors.border }]}>
                <Ionicons name="star" color="#FFB800" size={12} />
                <Text style={[styles.ratingText, { color: colors.text }]}>{rating}</Text>
                <Text style={[styles.reviewCount, { color: colors.textSecondary }]}>({reviewCount})</Text>
            </View>

            {/* Title */}
            <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
                {title}
            </Text>

            {/* Description */}
            {description && (
                <Text style={[styles.description, { color: colors.textSecondary }]} numberOfLines={1}>
                    {description}
                </Text>
            )}

            {/* Price */}
            {price && (
                <View style={styles.priceContainer}>
                    <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>From</Text>
                    <Text style={[styles.price, { color: colors.text }]}>${price}</Text>
                </View>
            )}

            {/* Book Now Button */}
            <TouchableOpacity
                style={[styles.button, { backgroundColor: buttonColor }]}
                onPress={onPress}
                onPressIn={handleButtonPressIn}
                onPressOut={handleButtonPressOut}
                activeOpacity={0.8}
            >
                <Animated.View
                    style={[
                        styles.buttonContent,
                        { transform: [{ scale: buttonScaleAnim }] }
                    ]}
                >
                    <Text style={styles.buttonText}>Book Now</Text>
                    <View style={styles.arrow}>
                        <Ionicons name="arrow-forward" color="white" size={14} />
                    </View>
                </Animated.View>
            </TouchableOpacity>

            {/* Favorite Button */}
            <TouchableOpacity
                style={[
                    styles.favoriteButton,
                    { backgroundColor: isDark ? 'rgba(30,41,59,0.9)' : 'rgba(255,255,255,0.9)', borderColor: colors.border }
                ]}
                onPress={handleWishlistToggle}
            >
                <Ionicons name={isFavorite ? "heart" : "heart-outline"} color={isFavorite ? "#EF4444" : (isDark ? "#94A3B8" : "#666")} size={16} />
            </TouchableOpacity>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    card: {
        width: 180,
        padding: 14,
        paddingTop: 18,
        borderRadius: 28,
        marginRight: 16,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.8)",
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 15,
        shadowOffset: {
            width: 0,
            height: 8,
        },
        elevation: 10,
        position: 'relative',
        overflow: 'hidden',
    },

    cardPressed: {
        shadowOpacity: 0.15,
        shadowRadius: 20,
        shadowOffset: {
            width: 0,
            height: 12,
        },
    },

    gradientOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '45%',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        opacity: 0.3,
    },

    circleWrapper: {
        width: 100,
        height: 100,
        borderRadius: 50,
        justifyContent: "center",
        alignItems: "center",
        alignSelf: "center",
        padding: 6,
        marginBottom: 4,
    },

    circle: {
        width: 88,
        height: 88,
        borderRadius: 44,
        justifyContent: "center",
        alignItems: "center",
        alignSelf: "center",
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 8,
        shadowOffset: {
            width: 0,
            height: 4,
        },
        elevation: 4,
    },

    image: {
        width: 60,
        height: 60,
    },

    ratingBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'center',
        backgroundColor: '#F8F9FA',
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 16,
        marginTop: 4,
        gap: 3,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },

    ratingText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#1A1A1A',
        marginLeft: 1,
    },

    reviewCount: {
        fontSize: 9,
        color: '#999',
        fontWeight: '500',
    },

    title: {
        marginTop: 8,
        fontSize: 16,
        fontWeight: "700",
        textAlign: "center",
        color: "#1A1A1A",
        minHeight: 22,
        letterSpacing: -0.2,
    },

    description: {
        marginTop: 2,
        fontSize: 11,
        color: '#888',
        textAlign: 'center',
        lineHeight: 14,
        paddingHorizontal: 2,
    },

    priceContainer: {
        flexDirection: 'row',
        alignItems: 'baseline',
        justifyContent: 'center',
        marginTop: 6,
        gap: 3,
    },

    priceLabel: {
        fontSize: 9,
        color: '#999',
        fontWeight: '500',
    },

    price: {
        fontSize: 16,
        fontWeight: '800',
        color: '#1A1A1A',
    },

    button: {
        marginTop: 10,
        height: 40,
        borderRadius: 22,
        paddingHorizontal: 14,
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 6,
        shadowOffset: {
            width: 0,
            height: 3,
        },
        elevation: 4,
        overflow: 'hidden',
    },

    buttonContent: {
        flex: 1,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        width: '100%',
    },

    buttonText: {
        color: "white",
        fontWeight: "700",
        fontSize: 13,
        letterSpacing: 0.2,
    },

    arrow: {
        width: 26,
        height: 26,
        borderRadius: 13,
        backgroundColor: "rgba(255,255,255,0.25)",
        justifyContent: "center",
        alignItems: "center",
    },

    favoriteButton: {
        position: 'absolute',
        top: 12,
        right: 12,
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: 'rgba(255,255,255,0.9)',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 6,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        elevation: 2,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.05)',
    },
});