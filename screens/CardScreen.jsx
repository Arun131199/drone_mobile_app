import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { removeFromCart, updateCartQuantity } from "../redux/cartSlice";

export default function CardScreen() {
    const dispatch = useDispatch();
    const navigation = useNavigation();
    const { items, totalQuantity, totalAmount } = useSelector((state) => state.cart);

    const handleQuantityChange = (id, delta) => {
        const item = items.find((cartItem) => cartItem.id === id);
        if (!item) return;

        const nextQuantity = item.quantity + delta;
        dispatch(updateCartQuantity({ id, quantity: nextQuantity }));
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>My Cart</Text>
                <Text style={styles.subtitle}>{totalQuantity} items</Text>
            </View>

            {items.length === 0 ? (
                <View style={styles.emptyState}>
                    <Ionicons name="cart-outline" size={48} color="#D1D5DB" />
                    <Text style={styles.emptyText}>Your cart is empty</Text>
                    <Text style={styles.emptySubtext}>Add products from the store to see them here.</Text>
                </View>
            ) : (
                <ScrollView contentContainerStyle={styles.content}>
                    {items.map((item) => (
                        <View key={item.id} style={styles.card}>
                            <Image
                                source={typeof item.images?.[0] === "string" ? { uri: item.images[0] } : item.images?.[0]}
                                style={styles.image}
                                resizeMode="cover"
                            />

                            <View style={styles.info}>
                                <View style={styles.nameRow}>
                                    <Text style={styles.name}>{item.name}</Text>
                                    <TouchableOpacity
                                        style={styles.removeButton}
                                        onPress={() => dispatch(removeFromCart(item.id))}
                                    >
                                        <Ionicons name="close" size={18} color="#EF4444" />
                                    </TouchableOpacity>
                                </View>

                                <Text style={styles.price}>₹{item.price.toFixed(2)} each</Text>
                                <Text style={styles.totalText}>Total: ₹{(item.price * item.quantity).toFixed(2)}</Text>

                                <View style={styles.quantityRow}>
                                    <TouchableOpacity
                                        style={styles.qtyButton}
                                        onPress={() => handleQuantityChange(item.id, -1)}
                                    >
                                        <Ionicons name="remove" size={16} color="#374151" />
                                    </TouchableOpacity>

                                    <Text style={styles.qtyText}>{item.quantity}</Text>

                                    <TouchableOpacity
                                        style={styles.qtyButton}
                                        onPress={() => handleQuantityChange(item.id, 1)}
                                    >
                                        <Ionicons name="add" size={16} color="#374151" />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    ))}
                </ScrollView>
            )}

            {items.length > 0 && (
                <View style={styles.footer}>
                    <View>
                        <Text style={styles.footerLabel}>Total</Text>
                        <Text style={styles.footerAmount}>₹{totalAmount.toFixed(2)}</Text>
                    </View>
                    <TouchableOpacity
                        style={styles.checkoutButton}
                        onPress={() => navigation.navigate("BuyScreen", { products: items, quantity: totalQuantity })}
                    >
                        <Text style={styles.checkoutText}>Checkout</Text>
                    </TouchableOpacity>
                </View>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 8,
    },
    title: {
        fontSize: 24,
        fontWeight: "700",
        color: "#111827",
    },
    subtitle: {
        marginTop: 4,
        color: "#6B7280",
    },
    emptyState: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 24,
    },
    emptyText: {
        marginTop: 12,
        fontSize: 16,
        fontWeight: "600",
        color: "#374151",
    },
    emptySubtext: {
        marginTop: 6,
        color: "#6B7280",
        textAlign: "center",
    },
    content: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    card: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 12,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
    },
    image: {
        width: 70,
        height: 70,
        borderRadius: 12,
        backgroundColor: "#F3F4F6",
    },
    info: {
        flex: 1,
        marginLeft: 12,
    },
    nameRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
    },
    name: {
        fontSize: 14,
        fontWeight: "700",
        color: "#111827",
        flex: 1,
        marginRight: 8,
    },
    price: {
        marginTop: 4,
        fontSize: 12,
        color: "#6B7280",
    },
    totalText: {
        marginTop: 2,
        fontSize: 12,
        fontWeight: "700",
        color: "#eab308",
    },
    quantityRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 10,
    },
    qtyButton: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: "#F3F4F6",
        justifyContent: "center",
        alignItems: "center",
    },
    qtyText: {
        marginHorizontal: 10,
        fontSize: 14,
        fontWeight: "700",
        color: "#111827",
    },
    removeButton: {
        padding: 4,
    },
    footer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingVertical: 14,
        borderTopWidth: 1,
        borderTopColor: "#E5E7EB",
        backgroundColor: "#FFFFFF",
    },
    footerLabel: {
        fontSize: 12,
        color: "#6B7280",
    },
    footerAmount: {
        fontSize: 18,
        fontWeight: "700",
        color: "#111827",
    },
    checkoutButton: {
        backgroundColor: "#eab308",
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 10,
    },
    checkoutText: {
        color: "#FFFFFF",
        fontWeight: "700",
    },
});