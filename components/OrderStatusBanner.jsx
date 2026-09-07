import { useEffect, useRef } from "react";
import { Animated, Text, View, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const statusLabel = {
    PENDING: "Pending", CONFIRMED: "Confirmed", PROCESSING: "Processing",
    SHIPPED: "Shipped", OUT_FOR_DELIVERY: "Out for Delivery",
    DELIVERED: "Delivered", CANCELLED: "Cancelled", RETURNED: "Returned", REFUNDED: "Refunded",
};

export default function OrderStatusBanner({ update, onDismiss, onPress }) {
    const slideAnim = useRef(new Animated.Value(-100)).current;

    useEffect(() => {
        if (!update) return;

        Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true }).start();

        const timer = setTimeout(() => {
            Animated.timing(slideAnim, { toValue: -100, duration: 300, useNativeDriver: true })
                .start(() => onDismiss());
        }, 4500);

        return () => clearTimeout(timer);
    }, [update]);

    if (!update) return null;

    return (
        <Animated.View style={[styles.container, { transform: [{ translateY: slideAnim }] }]}>
            <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
                <View style={styles.iconWrap}>
                    <Ionicons name="cube" size={20} color="#fff" />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.title}>Order {update.orderId}</Text>
                    <Text style={styles.subtitle}>
                        Status updated to {statusLabel[update.newStatus] || update.newStatus}
                    </Text>
                </View>
                <TouchableOpacity onPress={onDismiss} hitSlop={10}>
                    <Ionicons name="close" size={18} color="#9CA3AF" />
                </TouchableOpacity>
            </TouchableOpacity>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: "absolute",
        top: 50,
        left: 16,
        right: 16,
        zIndex: 999,
    },
    card: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#fff",
        borderRadius: 14,
        padding: 14,
        gap: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 8,
    },
    iconWrap: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: "#eab308",
        justifyContent: "center",
        alignItems: "center",
    },
    title: { fontSize: 14, fontWeight: "700", color: "#111827" },
    subtitle: { fontSize: 12, color: "#6B7280", marginTop: 2 },
});