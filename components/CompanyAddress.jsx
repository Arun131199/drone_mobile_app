import { useEffect, useState } from "react";
import { Linking, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { TrackedTouchableOpacity as TouchableOpacity } from "./TrackedTouchable";
import api from "../service/api";

// Used when the address from the dashboard can't be loaded
const FALLBACK = `Vayuratha Private Limited
No. 2/354, Ground Floor, Alka Centre,
Dr. C. L. Metha Road, Thoraipakkam,
Chennai - 600097`;

let saved = null;

/** The company's address on every course, product and job. Staff change it in the dashboard, under Courses. */
export default function CompanyAddress({ style }) {
    const [address, setAddress] = useState(saved);

    useEffect(() => {
        let open = true;
        api.get("/v1/app-config")
            .then((res) => { saved = res.data?.data?.companyAddress || FALLBACK; })
            .catch(() => { saved = saved || FALLBACK; })
            .finally(() => open && setAddress(saved));
        return () => { open = false; };
    }, []);

    if (!address) return null;
    const [name, ...lines] = address.split("\n").map((l) => l.trim()).filter(Boolean);
    const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([name, ...lines].join(" "))}`;

    return (
        <View style={[styles.card, style]}>
            <Ionicons name="location" size={20} color="#eab308" style={{ marginTop: 1 }} />
            <View style={{ flex: 1 }}>
                <Text style={styles.name}>{name}</Text>
                {!!lines.length && <Text style={styles.lines}>{lines.join(" ")}</Text>}
            </View>
            <TouchableOpacity
                style={styles.map}
                onPress={() => Linking.openURL(map).catch(() => {})}
                accessibilityRole="button"
                accessibilityLabel="Open the office in Google Maps"
            >
                <Ionicons name="navigate-outline" size={16} color="#111827" />
                <Text style={styles.mapText}>Map</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: "row", alignItems: "flex-start", gap: 10, backgroundColor: "#FFFFFF",
        borderWidth: 1, borderColor: "#E5E7EB", borderRadius: 16, padding: 14, marginBottom: 16,
    },
    name: { fontSize: 15, fontWeight: "700", color: "#111827" },
    lines: { fontSize: 13, lineHeight: 19, color: "#4B5563", marginTop: 2 },
    map: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "#FEF3C7", borderRadius: 10, paddingHorizontal: 12, minHeight: 40 },
    mapText: { fontSize: 13, fontWeight: "700", color: "#111827" },
});
