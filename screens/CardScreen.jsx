import { useCallback, useRef } from "react";
import { Alert, Image, ScrollView, StyleSheet, Text, View, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { removeCartItem, updateCartItem } from "../redux/cartSlice";
import { useTheme } from "../contexts/ThemeContext";
import TrackedTouchable from "../components/TrackedTouchable";
import { Analytics } from "../service/analytics";



const toAnalyticsItem = (item, quantity) => ({
    item_id: String(item.id),
    item_name: String(item.name || item.productName || ""),
    price: Number(item.price),
    quantity: Number(quantity ?? item.quantity ?? 1),
});

export default function CardScreen() {
    const dispatch = useDispatch();
    const navigation = useNavigation();
    const { items, totalQuantity, totalAmount } = useSelector((state) => state.cart);
    const { isDark, colors } = useTheme();
    const userId = useSelector((state) => state.auth.user?.id)
    const cartRef = useRef({ items, totalAmount });
    cartRef.current = { items, totalAmount };

    useFocusEffect(
        useCallback(() => {
            const { items: currentItems, totalAmount: currentAmount } = cartRef.current;
            if (currentItems.length === 0) {
                Analytics.logEvent("cart_empty_view");
            } else {
                Analytics.logEvent("view_cart", {
                    currency: "INR",
                    value: Number(currentAmount),
                    items: currentItems.map((cartItem) => toAnalyticsItem(cartItem)),
                });
            }
        }, [])
    );

    const handleQuantityChange = (item, delta) => {
        const nextQuantity = item.quantity + delta;
        if (nextQuantity < 1 || !userId) return;

        dispatch(
            updateCartItem({
                userId,
                itemId: item.id,
                itemType: item.type || "PRODUCTS",
                quantity: nextQuantity,
            })
        ).unwrap().catch((message) => Alert.alert("Cart", message));
    };

    const handleRemove = (item) => {
        if (!userId) return;
        Analytics.logEvent("remove_from_cart", {
            currency: "INR",
            value: Number(item.price) * Number(item.quantity),
            items: [toAnalyticsItem(item)],
        });

        dispatch(
            removeCartItem({
                userId,
                itemId: item.id,
                itemType: item.type || "PRODUCTS",
            })
        ).unwrap().catch((message) => Alert.alert("Cart", message));
    };

    const handleProductPress = (item) => {
        Analytics.logButton("cart_product_tap", {
            item_id: String(item.id),
            item_name: String(item.name || item.productName || ""),
        });
        navigation.navigate("StoreDetail", { product: item });
    };

    // Helper to format currency like Amazon/Flipkart (e.g., ₹4,25,000)
    const formatPrice = (amount) => {
        return Number(amount).toLocaleString('en-IN', {
            maximumFractionDigits: 0
        });
    };

    return (
        <SafeAreaView
            edges={["top", "left", "right"]}
            style={[styles.container, { backgroundColor: colors.background }]}
        >
            {/* Header Section */}
            <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
                <Text style={[styles.title, { color: colors.text }]}>My Cart</Text>
                <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                    {totalQuantity} {totalQuantity === 1 ? 'Item' : 'Items'}
                </Text>
            </View>

            {items.length === 0 ? (
                <View style={styles.emptyState}>
                    <Ionicons name="cart-outline" size={80} color={colors.textSecondary} style={{ opacity: 0.5 }} />
                    <Text style={[styles.emptyText, { color: colors.text }]}>Your Cart is Empty</Text>
                    <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
                        Looks like you haven't added anything to your cart yet.
                    </Text>
                    <TouchableOpacity
                        style={styles.continueBtn}
                        onPress={() => navigation.navigate("Store")} // Change this to your store screen route
                    >
                        <Text style={styles.continueBtnText}>Start Shopping</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                    {items.map((item) => (
                        <View key={`${item.type ?? "product"}-${item.id}`} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>

                            {/* Top Row: Image and Details */}
                            <View style={styles.cardTopRow}>
                                <TouchableOpacity
                                    onPress={() => handleProductPress(item)}
                                    activeOpacity={0.7}
                                    accessibilityRole="button"
                                    accessibilityLabel={`View ${item.name || item.productName || "product"}`}
                                >
                                    <Image
                                        source={typeof item.images?.[0] === "string" ? { uri: item.images[0] } : item.images?.[0]}
                                        style={styles.image}
                                        resizeMode="contain"
                                    />
                                </TouchableOpacity>

                                <View style={styles.info}>
                                    <View style={styles.nameRow}>
                                        <TouchableOpacity
                                            onPress={() => handleProductPress(item)}
                                            activeOpacity={0.7}
                                            accessibilityRole="button"
                                            accessibilityLabel={`View ${item.name || item.productName || "product"}`}
                                            style={{ flex: 1 }}
                                        >
                                            <Text numberOfLines={2} style={[styles.name, { color: colors.text }]}>
                                                {item.name || item.productName}
                                            </Text>
                                        </TouchableOpacity>
                                        <TrackedTouchable
                                            trackName="cart_remove_item_tap"
                                            trackParams={{ item_id: String(item.id) }}
                                            style={styles.removeButton}
                                            onPress={() => handleRemove(item)}
                                        >
                                            <Ionicons name="trash-outline" size={20} color="#EF4444" />
                                        </TrackedTouchable>
                                    </View>

                                    <View style={styles.priceContainer}>
                                        <Text style={[styles.price, { color: colors.textSecondary }]}>
                                            ₹{formatPrice(item.price)}
                                        </Text>
                                        {item.originalPrice && item.originalPrice > item.price && (
                                            <Text style={styles.strikePrice}>
                                                ₹{formatPrice(item.originalPrice)}
                                            </Text>
                                        )}
                                    </View>
                                </View>
                            </View>

                            {/* Bottom Row: Quantity and Total */}
                            <View style={[styles.cardBottomRow, { borderTopColor: colors.border }]}>
                                <View style={[styles.qtyContainer, { borderColor: colors.border }]}>
                                    <TrackedTouchable
                                        trackName="cart_quantity_decrease"
                                        trackParams={{ item_id: String(item.id) }}
                                        style={styles.qtyBtn}
                                        onPress={() => handleQuantityChange(item, -1)}
                                    >
                                        <Ionicons name="remove" size={18} color={item.quantity === 1 ? colors.textSecondary : colors.text} />
                                    </TrackedTouchable>

                                    <Text style={[styles.qtyText, { color: colors.text, borderLeftColor: colors.border, borderRightColor: colors.border }]}>
                                        {item.quantity}
                                    </Text>

                                    <TrackedTouchable
                                        trackName="cart_quantity_increase"
                                        trackParams={{ item_id: String(item.id) }}
                                        style={styles.qtyBtn}
                                        onPress={() => handleQuantityChange(item, 1)}
                                    >
                                        <Ionicons name="add" size={18} color={colors.text} />
                                    </TrackedTouchable>
                                </View>

                                <View style={styles.totalContainer}>
                                    <Text style={[styles.totalLabel, { color: colors.textSecondary }]}>Subtotal:</Text>
                                    <Text style={[styles.totalValue, { color: colors.text }]}>
                                        ₹{formatPrice(item.price * item.quantity)}
                                    </Text>
                                </View>
                            </View>
                        </View>
                    ))}

                    {/* Extra Space at bottom so footer doesn't overlap */}
                    <View style={{ height: 20 }} />
                </ScrollView>
            )}

            {/* Footer Section */}
            {items.length > 0 && (
                <View style={[styles.footer, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
                    <View style={styles.priceBreakdown}>
                        <Text style={[styles.footerLabel, { color: colors.textSecondary }]}>Total Amount</Text>
                        <Text style={[styles.footerAmount, { color: colors.text }]}>₹{formatPrice(totalAmount)}</Text>
                    </View>
                    <TrackedTouchable
                        trackName="cart_checkout_tap"
                        trackParams={{ item_count: items.length, cart_value: Number(totalAmount) }}
                        style={styles.checkoutButton}
                        onPress={() => navigation.navigate("BuyScreen", { products: items, quantity: totalQuantity })}
                    >
                        <Text style={styles.checkoutText}>Proceed to Checkout</Text>
                    </TrackedTouchable>
                </View>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 16,
        borderBottomWidth: 0.5,
        borderBottomColor: "#D1D5DB",
    },
    title: {
        fontSize: 22,
        fontWeight: "700",
    },
    subtitle: {
        marginTop: 4,
        fontSize: 14,
        fontWeight: "500",
    },
    emptyState: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 32,
    },
    emptyText: {
        marginTop: 20,
        fontSize: 20,
        fontWeight: "700",
    },
    emptySubtext: {
        marginTop: 8,
        fontSize: 14,
        textAlign: "center",
        lineHeight: 20,
    },
    continueBtn: {
        marginTop: 24,
        backgroundColor: "#eab308",
        paddingHorizontal: 32,
        paddingVertical: 12,
        borderRadius: 8,
    },
    continueBtnText: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 16,
    },
    content: {
        padding: 12,
    },
    card: {
        borderRadius: 8,
        borderWidth: 1,
        marginBottom: 16,
        overflow: "hidden",
    },
    cardTopRow: {
        flexDirection: "row",
        padding: 16,
    },
    image: {
        width: 90,
        height: 90,
        borderRadius: 8,
        backgroundColor: "#F9FAFB",
    },
    info: {
        flex: 1,
        marginLeft: 16,
        justifyContent: "space-between",
    },
    nameRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
    },
    name: {
        fontSize: 16,
        fontWeight: "500",
        flex: 1,
        marginRight: 8,
        lineHeight: 22,
    },
    removeButton: {
        padding: 4,
    },
    priceContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 8,
    },
    price: {
        fontSize: 16,
        fontWeight: "700",
    },
    strikePrice: {
        marginLeft: 8,
        fontSize: 14,
        color: "#9CA3AF",
        textDecorationLine: "line-through",
    },
    cardBottomRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderTopWidth: 1,
    },
    qtyContainer: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderRadius: 6,
        overflow: "hidden",
    },
    qtyBtn: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        justifyContent: "center",
        alignItems: "center",
    },
    qtyText: {
        fontSize: 14,
        fontWeight: "600",
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderLeftWidth: 1,
        borderRightWidth: 1,
    },
    totalContainer: {
        alignItems: "flex-end",
    },
    totalLabel: {
        fontSize: 12,
    },
    totalValue: {
        fontSize: 16,
        fontWeight: "700",
        marginTop: 2,
    },
    footer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 16,
        borderTopWidth: 1,
        elevation: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    priceBreakdown: {
        flex: 1,
    },
    footerLabel: {
        fontSize: 12,
    },
    footerAmount: {
        fontSize: 20,
        fontWeight: "800",
        marginTop: 2,
    },
    checkoutButton: {
        backgroundColor: "#eab308",
        paddingHorizontal: 24,
        paddingVertical: 14,
        borderRadius: 8,
        flexDirection: "row",
        alignItems: "center",
    },
    checkoutText: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 15,
    },
});