import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { downloadInvoice, emailInvoice } from "../../service/productApi";
import { useTheme } from "../../contexts/ThemeContext";


export default function OrderConfirmationScreen() {
    const navigation = useNavigation();
    const route = useRoute();
    const { order } = route.params || {};
    const { colors } = useTheme();
    const [downloading, setDownloading] = useState(false);
    const [emailing, setEmailing] = useState(false);

    const handleEmailInvoice = async () => {
        setEmailing(true);
        try {
            const res = await emailInvoice(order.orderId);
            Alert.alert("Sent!", res?.message || "Invoice has been emailed to you.");
        } catch (err) {
            Alert.alert("Failed", err?.response?.data?.message || "Could not send invoice email.");
        } finally {
            setEmailing(false);
        }
    };

    const handleDownloadInvoice = async () => {
        setDownloading(true);
        try {
            await downloadInvoice(order.orderId);
        } catch (err) {
            console.error("Invoice download error:", err);
            Alert.alert("Failed", err?.message || "Could not download invoice. Please try again.");
        } finally {
            setDownloading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <Ionicons name="checkmark-circle" size={90} color="#22c55e" />
                <Text style={styles.title}>Order Placed Successfully!</Text>
                <Text style={styles.subtitle}>Order ID: {order?.orderId}</Text>
                <Text style={styles.amount}>₹{order?.totalAmount}</Text>

                <TouchableOpacity
                    style={styles.emailButton}
                    onPress={handleEmailInvoice}
                    disabled={emailing}
                >
                    {emailing ? (
                        <ActivityIndicator color={colors?.primary || "#e6a200"} />
                    ) : (
                        <>
                            <Ionicons name="mail-outline" size={18} color={colors?.primary || "#e6a200"} />
                            <Text style={[styles.emailButtonText, { color: colors?.primary || "#e6a200" }]}>Email Invoice</Text>
                        </>
                    )}
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.homeButton}
                    onPress={() => navigation.navigate("MainTabs")}
                >
                    <Text style={styles.homeButtonText}>Continue Shopping</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#fff" },
    content: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
    title: { fontSize: 22, fontWeight: "bold", marginTop: 16, textAlign: "center" },
    subtitle: { fontSize: 14, color: "#666", marginTop: 8 },
    amount: { fontSize: 28, fontWeight: "bold", marginTop: 8, marginBottom: 32 },
    invoiceButton: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 14, paddingHorizontal: 28, borderRadius: 10, marginBottom: 16 },
    invoiceButtonText: { color: "#fff", fontWeight: "600", fontSize: 15 },
    homeButton: { paddingVertical: 10 },
    homeButtonText: { color: "#666", fontSize: 14, fontWeight: "500" },
    emailButton: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 10, marginBottom: 16 },
    emailButtonText: { fontWeight: "600", fontSize: 14 },
});