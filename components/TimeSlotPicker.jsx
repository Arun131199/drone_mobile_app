import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { TrackedTouchableOpacity as TouchableOpacity } from "./TrackedTouchable";
import { useTheme } from "../contexts/ThemeContext";

const BRAND_GOLD = "#eab308";
const PERIODS = [
    { name: "Morning", from: 0, to: 12 },
    { name: "Afternoon", from: 12, to: 16 },
    { name: "Evening", from: 16, to: 24 },
];

/** "04:30 PM" -> 16.5 */
export const slotHour = (slot) => {
    const [, h, m, half] = /^(\d{1,2}):(\d{2})\s*([AP]M)$/i.exec(slot) ?? [];
    return (Number(h) % 12) + (half?.toUpperCase() === "PM" ? 12 : 0) + Number(m) / 60;
};

/** Start times grouped by part of the day, so a long list stays short on screen. */
export default function TimeSlotPicker({ slots, value, onChange }) {
    const { isDark, colors } = useTheme();
    const [opened, setOpened] = useState(null);

    const text = colors?.text ?? (isDark ? "#F9FAFB" : "#0F172A");
    const muted = colors?.textSecondary ?? (isDark ? "#9CA3AF" : "#64748B");
    const border = colors?.border ?? (isDark ? "#1F2937" : "#E5E7EB");
    const card = colors?.card ?? (isDark ? "#111827" : "#FFFFFF");
    const picked = isDark ? "#3A2F0B" : "#FEF9C3";

    const groups = PERIODS
        .map((p) => ({ name: p.name, slots: slots.filter((s) => slotHour(s) >= p.from && slotHour(s) < p.to) }))
        .filter((g) => g.slots.length > 0);

    if (groups.length === 0) {
        return <Text style={[styles.empty, { color: muted }]}>No times left on this day. Please choose another date.</Text>;
    }
    const group = groups.find((g) => g.name === opened) ?? groups.find((g) => g.slots.includes(value)) ?? groups[0];

    return (
        <View>
            <View style={[styles.tabs, { backgroundColor: isDark ? "#1F2937" : "#F1F5F9" }]}>
                {groups.map((g) => {
                    const on = g.name === group.name;
                    return (
                        <TouchableOpacity
                            key={g.name}
                            onPress={() => setOpened(g.name)}
                            style={[styles.tab, on && { backgroundColor: card }]}
                            accessibilityRole="tab"
                            accessibilityState={{ selected: on }}
                        >
                            <Text style={[styles.tabText, { color: on ? text : muted }]}>{g.name}</Text>
                        </TouchableOpacity>
                    );
                })}
            </View>
            <View style={styles.grid}>
                {group.slots.map((s) => {
                    const on = value === s;
                    return (
                        <TouchableOpacity
                            key={s}
                            onPress={() => onChange(s)}
                            activeOpacity={0.8}
                            style={[styles.slot, { borderColor: on ? BRAND_GOLD : border, backgroundColor: on ? picked : card }]}
                            accessibilityRole="radio"
                            accessibilityState={{ selected: on }}
                        >
                            <Text style={[styles.slotText, { color: text }]}>{s}</Text>
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    tabs: { flexDirection: "row", borderRadius: 12, padding: 4, marginBottom: 12 },
    tab: { flex: 1, height: 40, borderRadius: 9, alignItems: "center", justifyContent: "center" },
    tabText: { fontSize: 13, fontWeight: "700" },
    grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    slot: { width: "31%", flexGrow: 1, maxWidth: "32.5%", height: 46, borderWidth: 1.5, borderRadius: 12, alignItems: "center", justifyContent: "center" },
    slotText: { fontSize: 13.5, fontWeight: "700", fontVariant: ["tabular-nums"] },
    empty: { fontSize: 13.5, lineHeight: 19 },
});
