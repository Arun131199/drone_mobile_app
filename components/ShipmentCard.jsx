import { Alert, Linking, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";

/** Courier and tracking ID that staff added to a store order. Nothing is shown until they add one. */
export default function ShipmentCard({ order, colors }) {
    if (!order?.trackingNumber) return null;

    const copy = async () => {
        await Clipboard.setStringAsync(order.trackingNumber);
        Alert.alert("Copied", "Tracking ID copied");
    };

    const open = async () => {
        try {
            await Linking.openURL(order.trackingUrl);
        } catch {
            Alert.alert("Could not open", "Please copy the tracking ID and check it on the courier's website.");
        }
    };

    return (
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.head}>
                <View style={styles.icon}>
                    <Ionicons name="cube" size={18} color="#B45309" />
                </View>
                <Text style={[styles.title, { color: colors.text }]}>Shipment Details</Text>
            </View>

            <View style={styles.row}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>Courier</Text>
                <Text style={[styles.value, { color: colors.text }]}>{order.courierName || "-"}</Text>
            </View>
            <View style={styles.row}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>Tracking ID</Text>
                <TouchableOpacity onPress={copy} style={styles.copyRow} accessibilityLabel="Copy tracking ID">
                    <Text style={[styles.value, styles.mono, { color: colors.text }]} selectable>{order.trackingNumber}</Text>
                    <Ionicons name="copy-outline" size={16} color="#B45309" />
                </TouchableOpacity>
            </View>

            {order.trackingUrl ? (
                <TouchableOpacity style={styles.button} onPress={open} activeOpacity={0.8}>
                    <Ionicons name="open-outline" size={16} color="#fff" />
                    <Text style={styles.buttonText}>Track on courier website</Text>
                </TouchableOpacity>
            ) : (
                <Text style={[styles.hint, { color: colors.textSecondary }]}>
                    Use this tracking ID on {order.courierName || "the courier"}'s website or app to see where your parcel is.
                </Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    card: { marginTop: 16, marginHorizontal: 16, borderWidth: 1, borderRadius: 14, padding: 16 },
    head: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12 },
    icon: { width: 32, height: 32, borderRadius: 16, backgroundColor: "#FEF3C7", alignItems: "center", justifyContent: "center" },
    title: { fontSize: 16, fontWeight: "700" },
    row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 6, gap: 12 },
    label: { fontSize: 13 },
    value: { fontSize: 14, fontWeight: "600", flexShrink: 1, textAlign: "right" },
    mono: { letterSpacing: 0.5 },
    copyRow: { flexDirection: "row", alignItems: "center", gap: 6, flexShrink: 1 },
    button: {
        marginTop: 12, backgroundColor: "#eab308", borderRadius: 10, paddingVertical: 12,
        flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8,
    },
    buttonText: { color: "#fff", fontWeight: "700", fontSize: 14 },
    hint: { fontSize: 12, marginTop: 8, lineHeight: 17 },
});
