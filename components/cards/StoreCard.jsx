import { useEffect, useState } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
    TrackedTouchableOpacity as TouchableOpacity,
    TrackedTouchableWithoutFeedback as TouchableWithoutFeedback,
} from "../TrackedTouchable";
import { useTheme } from "../../contexts/ThemeContext";
import { rupees } from "../../utils/rpto";
import FitImage from "./FitImage";

/** Product in the store grid: big photo with an ADD button that turns into - 1 +. Fills its column. */
export default function StoreCard({
    image,
    name,
    price,
    quantity = 0, // how many are in the cart
    stock,
    onQuantityChange,
    ratings,
    discount,
    originalPrice,
    index = 0,
    inStock = true,
    onPress,
}) {
    const { isDark, colors } = useTheme();
    const [appear] = useState(() => new Animated.Value(0));

    useEffect(() => {
        Animated.timing(appear, { toValue: 1, duration: 300, delay: Math.min(index, 8) * 50, useNativeDriver: true }).start();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const hasOffer = originalPrice > price;
    const discountPercent = hasOffer ? Math.round(((originalPrice - price) / originalPrice) * 100) : discount || 0;
    const canAddMore = inStock && (stock == null || quantity < stock);

    return (
        <TouchableWithoutFeedback onPress={onPress}>
            <Animated.View
                style={[
                    styles.card,
                    {
                        opacity: appear,
                        transform: [{ scale: appear.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1] }) }],
                    },
                ]}
            >
                <View style={styles.photoArea}>
                    <FitImage
                        plain
                        source={image}
                        placeholderColor={colors.textSecondary}
                        style={[styles.photo, { backgroundColor: colors.card, borderColor: colors.border }, !inStock && styles.faded]}
                    />
                    {discountPercent > 0 && (
                        <View style={styles.offer}>
                            <Text style={styles.offerText} maxFontSizeMultiplier={1.2}>{discountPercent}% OFF</Text>
                        </View>
                    )}

                    {quantity > 0 ? (
                        // Takes every touch here, so a tap on the number or a disabled + does not open the product
                        <View style={[styles.control, styles.stepper]} onStartShouldSetResponder={() => true}>
                            <TouchableOpacity
                                style={styles.stepperButton}
                                onPress={() => onQuantityChange?.(quantity - 1)}
                                hitSlop={{ top: 6, bottom: 6, left: 4 }}
                                accessibilityRole="button"
                                accessibilityLabel={quantity === 1 ? `Remove ${name} from cart` : `One less ${name}`}
                            >
                                <Ionicons name="remove" size={17} color="#1A1A1A" />
                            </TouchableOpacity>
                            <Text style={styles.stepperText} maxFontSizeMultiplier={1.2} accessibilityLabel={`${quantity} in cart`}>
                                {quantity}
                            </Text>
                            <TouchableOpacity
                                style={[styles.stepperButton, !canAddMore && styles.faded]}
                                onPress={() => onQuantityChange?.(quantity + 1)}
                                disabled={!canAddMore}
                                hitSlop={{ top: 6, bottom: 6, right: 4 }}
                                accessibilityRole="button"
                                accessibilityLabel={`One more ${name}`}
                                accessibilityState={{ disabled: !canAddMore }}
                            >
                                <Ionicons name="add" size={17} color="#1A1A1A" />
                            </TouchableOpacity>
                        </View>
                    ) : inStock ? (
                        <TouchableOpacity
                            style={[styles.control, styles.addButton]}
                            onPress={() => onQuantityChange?.(1)}
                            activeOpacity={0.7}
                            hitSlop={6}
                            accessibilityRole="button"
                            accessibilityLabel={`Add ${name} to cart`}
                        >
                            <Text style={styles.addText} maxFontSizeMultiplier={1.2}>ADD</Text>
                        </TouchableOpacity>
                    ) : (
                        <View style={[styles.control, styles.soldOut]}>
                            <Text style={styles.soldOutText} maxFontSizeMultiplier={1.2}>Out of stock</Text>
                        </View>
                    )}
                </View>

                <View style={styles.priceRow}>
                    <Text style={[styles.price, { color: colors.text }]}>{rupees(price)}</Text>
                    {hasOffer && (
                        <Text style={[styles.originalPrice, { color: colors.textSecondary }]}>{rupees(originalPrice)}</Text>
                    )}
                </View>
                <Text style={[styles.name, { color: colors.text }]} numberOfLines={2}>
                    {name || "Product"}
                </Text>
                {ratings > 0 && (
                    <View style={styles.rating} accessible accessibilityLabel={`Rated ${ratings.toFixed(1)} out of 5`}>
                        <Ionicons name="star" size={11} color="#D97706" />
                        <Text style={[styles.ratingText, { color: isDark ? "#FDE68A" : "#92400E" }]}>{ratings.toFixed(1)}</Text>
                    </View>
                )}
            </Animated.View>
        </TouchableWithoutFeedback>
    );
}

const styles = StyleSheet.create({
    card: { flex: 1, marginBottom: 16 },
    // the button hangs over the photo's edge; the padding keeps it inside this view so Android gets the touch
    photoArea: { paddingBottom: 10 },
    photo: { width: "100%", aspectRatio: 0.95, borderRadius: 16, borderWidth: 1 },
    faded: { opacity: 0.45 },
    offer: {
        position: "absolute",
        top: 10,
        left: 0,
        backgroundColor: "#15803D",
        paddingHorizontal: 7,
        paddingVertical: 3,
        borderTopRightRadius: 7,
        borderBottomRightRadius: 7,
    },
    offerText: { fontSize: 10, fontWeight: "800", color: "#FFFFFF" },
    control: {
        position: "absolute",
        right: 7,
        bottom: 0,
        height: 32,
        borderRadius: 10,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        shadowColor: "#000",
        shadowOpacity: 0.12,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
        elevation: 3,
    },
    addButton: { width: 58, backgroundColor: "#FFFBEB", borderWidth: 1.5, borderColor: "#EAB308" },
    addText: { fontSize: 13, fontWeight: "800", color: "#854D0E" },
    stepper: { width: 84, backgroundColor: "#EAB308" },
    stepperButton: { flex: 1, alignSelf: "stretch", alignItems: "center", justifyContent: "center" },
    stepperText: { minWidth: 22, textAlign: "center", fontSize: 14, fontWeight: "800", color: "#1A1A1A" },
    soldOut: { paddingHorizontal: 9, backgroundColor: "#F3F4F6" },
    soldOutText: { fontSize: 11, fontWeight: "700", color: "#4B5563" },
    priceRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", columnGap: 6, marginTop: 4 },
    price: { fontSize: 16, fontWeight: "800" },
    originalPrice: { fontSize: 11, textDecorationLine: "line-through" },
    name: { fontSize: 12, lineHeight: 16, fontWeight: "500", marginTop: 2 },
    rating: { flexDirection: "row", alignItems: "center", gap: 3, marginTop: 3 },
    ratingText: { fontSize: 11, fontWeight: "700" },
});
