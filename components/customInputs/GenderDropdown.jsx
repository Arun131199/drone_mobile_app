import React, { useState } from "react";
import { Keyboard, Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

// Saved values match the ones the admin dashboard's walk-in form uses
export const GENDER_OPTIONS = [
    { label: "Male", value: "Male" },
    { label: "Female", value: "Female" },
    { label: "Others", value: "Other" },
];

/** Gender field for every form: tap to pick Male, Female or Others. `style` / `textStyle` match it to the form's inputs. */
export default function GenderDropdown({
    value,
    onChange,
    style,
    textStyle,
    placeholder = "Select gender",
    iconColor = "#94A3B8",
    showIcon = true,
}) {
    const [open, setOpen] = useState(false);
    const selected = GENDER_OPTIONS.find((option) => option.value === value);

    return (
        <>
            <TouchableOpacity
                style={[styles.field, style]}
                onPress={() => {
                    Keyboard.dismiss();
                    setOpen(true);
                }}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={`Gender, ${selected?.label || "not selected"}`}
            >
                {showIcon && <Ionicons name="person-outline" size={20} color={iconColor} />}
                <Text
                    style={[styles.text, showIcon && styles.textAfterIcon, textStyle, !selected && styles.placeholder]}
                    numberOfLines={1}
                >
                    {selected?.label || placeholder}
                </Text>
                <Ionicons name={open ? "chevron-up" : "chevron-down"} size={18} color={iconColor} />
            </TouchableOpacity>

            <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
                <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={() => setOpen(false)}>
                    <View style={styles.sheet}>
                        <Text style={styles.sheetTitle}>Select gender</Text>
                        {GENDER_OPTIONS.map((option) => {
                            const active = option.value === value;
                            return (
                                <TouchableOpacity
                                    key={option.value}
                                    style={[styles.option, active && styles.optionActive]}
                                    onPress={() => {
                                        onChange(option.value);
                                        setOpen(false);
                                    }}
                                    activeOpacity={0.7}
                                    accessibilityRole="button"
                                    accessibilityLabel={option.label}
                                >
                                    <Text style={[styles.optionText, active && styles.optionTextActive]}>
                                        {option.label}
                                    </Text>
                                    {active && <Ionicons name="checkmark-circle" size={20} color="#eab308" />}
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </TouchableOpacity>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    field: { flexDirection: "row", alignItems: "center" },
    text: { flex: 1, fontSize: 15, color: "#0F172A" },
    textAfterIcon: { marginLeft: 10 },
    placeholder: { color: "#94A3B8" },
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.4)",
        justifyContent: "center",
        paddingHorizontal: 32,
    },
    sheet: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 12 },
    sheetTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#111827",
        paddingHorizontal: 12,
        paddingVertical: 10,
    },
    option: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 12,
        paddingVertical: 14,
        borderRadius: 10,
    },
    optionActive: { backgroundColor: "#FEF9C3" },
    optionText: { fontSize: 16, color: "#111827" },
    optionTextActive: { fontWeight: "700" },
});
