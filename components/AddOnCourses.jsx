import { useState } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { TrackedTouchableOpacity as TouchableOpacity } from "./TrackedTouchable";
import { formatDay, rupees } from "../utils/rpto";

const FIRST = 3;

/** Optional second course on the same payment: add one, then pick its batch. In a combo the second course is fixed. */
export default function AddOnCourses({ courses, course, slot, onCourse, onSlot, disabled, combo = false }) {
    const [all, setAll] = useState(false);
    if (!courses.length) return null;
    const shown = all ? courses : courses.filter((c, i) => i < FIRST || c.id === course?.id);

    return (
        <View>
            <Text style={styles.title}>{combo ? "Second course in your combo" : "Add another course"}</Text>
            <Text style={styles.note}>{combo ? "Choose its batch too. One price for both courses." : "Optional. Book both now and pay together."}</Text>
            {shown.map((c) => {
                const on = c.id === course?.id;
                return (
                    <View key={c.id} style={[styles.card, on && styles.cardOn]}>
                        <View style={styles.row}>
                            {c.courseImage
                                ? <Image source={{ uri: c.courseImage }} style={styles.photo} />
                                : <View style={[styles.photo, styles.noPhoto]}><Ionicons name="school" size={22} color="#4F46E5" /></View>}
                            <View style={{ flex: 1 }}>
                                <Text style={styles.name} numberOfLines={2}>{c.courseName}</Text>
                                <Text style={styles.detail}>{[!combo && rupees(c.price), c.duration].filter(Boolean).join(" · ")}</Text>
                            </View>
                            {!combo && <TouchableOpacity
                                style={[styles.button, on && styles.buttonOn]}
                                onPress={() => onCourse(on ? null : c)}
                                disabled={disabled}
                                accessibilityRole="button"
                                accessibilityLabel={`${on ? "Remove" : "Add"} ${c.courseName}`}
                            >
                                <Text style={[styles.buttonText, on && styles.buttonTextOn]}>{on ? "Remove" : "+ Add"}</Text>
                            </TouchableOpacity>}
                        </View>
                        {on && (
                            <>
                                <Text style={styles.pick}>Choose a batch for this course</Text>
                                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} keyboardShouldPersistTaps="handled">
                                    {c.slots.map((s) => {
                                        const mine = s.id === slot?.id;
                                        return (
                                            <TouchableOpacity
                                                key={s.id}
                                                style={[styles.slot, mine && styles.slotOn]}
                                                onPress={() => onSlot(s)}
                                                disabled={disabled}
                                                accessibilityRole="radio"
                                                accessibilityState={{ checked: mine }}
                                            >
                                                <Text style={[styles.slotDate, mine && { color: "#FFFFFF" }]}>{formatDay(s.startDate)}</Text>
                                                <Text style={[styles.slotSeats, mine && { color: "#E0E7FF" }]}>{s.batchName} · {s.availableSeats} seats left</Text>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </ScrollView>
                            </>
                        )}
                    </View>
                );
            })}
            {!all && courses.length > shown.length && (
                <TouchableOpacity onPress={() => setAll(true)} style={styles.more} accessibilityRole="button">
                    <Text style={styles.moreText}>Show all {courses.length} courses</Text>
                </TouchableOpacity>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    title: { fontSize: 15, fontWeight: "700", color: "#111827", marginTop: 18 },
    note: { fontSize: 13, color: "#6B7280", marginTop: 2, marginBottom: 10 },
    card: { backgroundColor: "#FFFFFF", borderWidth: 1.5, borderColor: "#E5E7EB", borderRadius: 12, padding: 12, marginBottom: 10 },
    cardOn: { borderColor: "#4F46E5" },
    row: { flexDirection: "row", alignItems: "center", gap: 12 },
    photo: { width: 48, height: 48, borderRadius: 10, backgroundColor: "#EEF2FF" },
    noPhoto: { alignItems: "center", justifyContent: "center" },
    name: { fontSize: 15, fontWeight: "700", color: "#111827" },
    detail: { fontSize: 13, color: "#6B7280", marginTop: 2 },
    button: { borderWidth: 1.5, borderColor: "#4F46E5", borderRadius: 10, paddingHorizontal: 14, minHeight: 40, justifyContent: "center" },
    buttonOn: { borderColor: "#D1D5DB" },
    buttonText: { color: "#4F46E5", fontWeight: "700", fontSize: 14 },
    buttonTextOn: { color: "#4B5563" },
    pick: { fontSize: 13, fontWeight: "600", color: "#374151", marginTop: 12, marginBottom: 8 },
    slot: { borderWidth: 1.5, borderColor: "#E5E7EB", borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10 },
    slotOn: { backgroundColor: "#4F46E5", borderColor: "#4F46E5" },
    slotDate: { fontSize: 14, fontWeight: "700", color: "#111827" },
    slotSeats: { fontSize: 12, color: "#6B7280", marginTop: 2 },
    more: { paddingVertical: 10, alignItems: "center" },
    moreText: { color: "#2563EB", fontWeight: "600", fontSize: 14 },
});
