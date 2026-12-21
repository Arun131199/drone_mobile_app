import React from "react";
import { Text, StyleSheet } from "react-native";
import { TrackedTouchableOpacity as TouchableOpacity } from "../TrackedTouchable";
import { isToday, isSameDate, isDisabled } from "./calendarUtils";
import { useTheme } from "../../contexts/ThemeContext";

export default function CalendarDay({
    item,
    selectedDate,
    onSelectDate,
    minDate,
    primaryColor = "#eab308",
}) {
    const { colors } = useTheme();
    const selected = isSameDate(item.date, selectedDate);
    const today = isToday(item.date);
    const disabled = isDisabled(item.date, minDate);

    return (
        <TouchableOpacity
            activeOpacity={0.8}
            disabled={disabled}
            onPress={() => onSelectDate(item.date)}
            style={[
                styles.dayContainer,

                !item.currentMonth && styles.outsideMonth,

                today && {
                    borderWidth: 2,
                    borderColor: primaryColor,
                },

                selected && {
                    backgroundColor: primaryColor,
                    borderWidth: 0,
                },

                disabled && styles.disabled,
            ]}
        >
            <Text
                style={[
                    styles.dayText,
                    { color: colors.text },

                    !item.currentMonth && styles.outsideText,

                    disabled && styles.disabledText,

                    selected && styles.selectedText,
                ]}
            >
                {item.day}
            </Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    dayContainer: {
        width: 42,
        height: 42,
        borderRadius: 21,

        justifyContent: "center",
        alignItems: "center",

        marginVertical: 6,
    },

    dayText: {
        fontSize: 16,
        color: "#1F2937",
        fontWeight: "600",
    },

    selectedText: {
        color: "#fff",
    },

    outsideMonth: {
        opacity: 0.35,
    },

    outsideText: {
        color: "#9CA3AF",
    },

    disabled: {
        opacity: 0.25,
    },

    disabledText: {
        color: "#9CA3AF",
    },
});