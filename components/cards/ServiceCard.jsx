import { View, Text, StyleSheet, Animated } from "react-native";
import { TrackedTouchableOpacity as TouchableOpacity } from "../TrackedTouchable";
import { Ionicons } from "@expo/vector-icons";
import { useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toggleWishlist } from "../../redux/wishlistSlice";
import { useTheme } from "../../contexts/ThemeContext";
import FitImage from "./FitImage";

export default function ServiceCard({
    title,
    image,
    onPress,
    bgColor,
    buttonColor,
    description,
    rating = 4.5,
    reviewCount = 128,
    item,
    style,
}) {
    const [isPressed, setIsPressed] = useState(false);
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const buttonScaleAnim = useRef(new Animated.Value(1)).current;
    const dispatch = useDispatch();
    const userId = useSelector((state) => state.auth.user?.id);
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
                style, // 👈 Apply external width here
                { transform: [{ scale: scaleAnim }] },
                isPressed && styles.cardPressed
            ]}
        >
            {/* Service photo, shown whole */}
            <FitImage
                source={image}
                placeholderColor={colors.textSecondary}
                style={[styles.photo, { backgroundColor: bgColor || (isDark ? '#0F172A' : '#F1F5F9') }]}
            />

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
        padding: 14,
        paddingTop: 18,
        borderRadius: 24,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "rgba(0,0,0,0.05)", // Light border instead of shadow
        position: 'relative',
        overflow: 'hidden',
    },

    cardPressed: {
        opacity: 0.9,
    },

    photo: {
        marginTop: -18,
        marginHorizontal: -14,
        height: 110,
        marginBottom: 4,
    },

    ratingBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'center',
        backgroundColor: '#F8F9FA',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 16,
        marginTop: 8,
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
        fontSize: 15, // Slightly reduced for grid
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
        height: 38, // Slightly reduced for grid fit
        borderRadius: 20,
        paddingHorizontal: 12,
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
        fontSize: 12,
        letterSpacing: 0.2,
    },

    arrow: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: "rgba(255,255,255,0.25)",
        justifyContent: "center",
        alignItems: "center",
    },

    favoriteButton: {
        position: 'absolute',
        top: 12,
        right: 12,
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: 'rgba(255,255,255,0.9)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.05)',
    },
});