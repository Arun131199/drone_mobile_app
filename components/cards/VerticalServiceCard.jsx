import { View, Text, StyleSheet, TouchableOpacity, Image, Animated } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toggleWishlist } from "../../redux/wishlistSlice";
import { useTheme } from "../../contexts/ThemeContext";
export default function VerticalServiceCard({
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
    const userId = useSelector((state) => state.auth.user?.id);
    const [isPressed, setIsPressed] = useState(false);
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const buttonScaleAnim = useRef(new Animated.Value(1)).current;
    const dispatch = useDispatch();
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
        dispatch(toggleWishlist({ userId, itemId: item.id, itemType: "service" }));
    };

    return (
        <TouchableOpacity
            activeOpacity={0.9}
            onPress={onPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
        >
            <Animated.View
                style={[
                    styles.card,
                    { backgroundColor: colors.card, borderColor: colors.border },
                    { transform: [{ scale: scaleAnim }] },
                    isPressed && styles.cardPressed
                ]}
            >
                <View style={[styles.gradientOverlay, { backgroundColor: bgColor + '15' }]} />

                <View style={styles.contentRow}>
                    {/* Image Section */}
                    <View style={[styles.imageCircle, { backgroundColor: bgColor }]}>
                        <Image
                            source={typeof image === "string" ? { uri: image } : image}
                            style={styles.image}
                            resizeMode="contain"
                        />
                    </View>

                    {/* Content Section */}
                    <View style={styles.contentContainer}>
                        {/* Title */}
                        <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
                            {title}
                        </Text>

                        {/* Description */}
                        {description && (
                            <Text style={[styles.description, { color: colors.textSecondary }]} numberOfLines={2}>
                                {description}
                            </Text>
                        )}

                        {/* Rating */}
                        <View style={styles.ratingContainer}>
                            <View style={[styles.ratingBadge, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#F8F9FA', borderColor: colors.border }]}>
                                <Ionicons name="star" color="#FFB800" size={14} />
                                <Text style={[styles.ratingText, { color: colors.text }]}>{rating}</Text>
                                <Text style={[styles.reviewCount, { color: colors.textSecondary }]}>({reviewCount})</Text>
                            </View>
                        </View>

                        {/* Price & Button */}
                        <View style={styles.bottomRow}>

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
                                    <Ionicons name="arrow-forward" color="white" size={16} />
                                </Animated.View>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                {/* Favorite Button */}
                <TouchableOpacity style={[styles.favoriteButton, { backgroundColor: isDark ? 'rgba(30,41,59,0.9)' : 'rgba(255,255,255,0.9)' }]} onPress={handleWishlistToggle}>
                    <Ionicons name={isFavorite ? "heart" : "heart-outline"} color={isFavorite ? "#EF4444" : (isDark ? "#94A3B8" : "#666")} size={18} />
                </TouchableOpacity>
            </Animated.View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.8)",
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 10,
        shadowOffset: {
            width: 0,
            height: 4,
        },
        elevation: 4,
        position: 'relative',
        overflow: 'hidden',
    },

    cardPressed: {
        shadowOpacity: 0.1,
        shadowRadius: 15,
    },

    gradientOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '100%',
        opacity: 0.1,
    },

    contentRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
    },

    imageWrapper: {
        width: 90,
        height: 90,
        borderRadius: 16,
        justifyContent: "center",
        alignItems: "center",
        padding: 6,
        flexShrink: 0,
    },

    imageCircle: {
        width: 78,
        height: 78,
        borderRadius: 14,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 6,
        shadowOffset: {
            width: 0,
            height: 3,
        },
        elevation: 3,
    },

    image: {
        width: 55,
        height: 55,
    },

    contentContainer: {
        flex: 1,
    },

    title: {
        fontSize: 16,
        fontWeight: "700",
        color: "#1A1A1A",
        marginBottom: 2,
    },

    description: {
        fontSize: 12,
        color: '#888',
        lineHeight: 16,
        marginBottom: 4,
    },

    ratingContainer: {
        marginBottom: 8,
    },

    ratingBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8F9FA',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 12,
        gap: 3,
        alignSelf: 'flex-start',
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },

    ratingText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#1A1A1A',
    },

    reviewCount: {
        fontSize: 10,
        color: '#999',
        fontWeight: '500',
    },

    bottomRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    price: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1A1A1A',
    },

    button: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 6,
        shadowOffset: {
            width: 0,
            height: 3,
        },
        elevation: 3,
        overflow: 'hidden',
    },

    buttonContent: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },

    buttonText: {
        color: "white",
        fontWeight: "700",
        fontSize: 12,
        letterSpacing: 0.2,
    },

    favoriteButton: {
        position: 'absolute',
        top: 10,
        right: 10,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.9)',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 4,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        elevation: 2,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.05)',
    },
});