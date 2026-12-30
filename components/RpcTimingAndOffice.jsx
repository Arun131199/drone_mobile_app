import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const TIMING = {
    days: "6 Days",
    hours: "9:30 AM – 5:00 PM",
    note: "Night flying included",
};

/** Class timing, shown on the RPC course page only. */
export function RpcTiming() {
    return (
        <View style={styles.section}>
            <Text style={styles.title}>🕘 Course Timing</Text>
            <View style={styles.card}>
                <View style={styles.row}>
                    <Ionicons name="calendar-outline" size={22} color="#eab308" />
                    <Text style={styles.main}>{TIMING.days}</Text>
                </View>
                <View style={[styles.row, styles.gap]}>
                    <Ionicons name="time-outline" size={22} color="#eab308" />
                    <Text style={styles.main}>{TIMING.hours}</Text>
                </View>
                <View style={styles.night}>
                    <Ionicons name="moon" size={16} color="#FBBF24" />
                    <Text style={styles.nightText}>{TIMING.note}</Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    section: { marginTop: 8, marginBottom: 12 },
    title: { fontSize: 20, fontWeight: "700", color: "#111827", marginBottom: 12 },
    card: {
        backgroundColor: "#FFFFFF",
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },
    row: { flexDirection: "row", alignItems: "center", gap: 10 },
    gap: { marginTop: 10 },
    main: { fontSize: 16, fontWeight: "700", color: "#111827", flexShrink: 1 },
    night: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        gap: 6,
        marginTop: 14,
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 20,
        backgroundColor: "#1E293B",
    },
    nightText: { fontSize: 13, fontWeight: "600", color: "#FFFFFF" },
});
