import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet } from "react-native";

import CalendarHeader from "./CalendarHeader";
import CalendarDay from "./CalendarDay";
import { generateCalendar } from "./calendarUtils";
import { useTheme } from "../../contexts/ThemeContext";

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function Calendar({
    value,
    onDateSelect,
    minDate,
    primaryColor = "#eab308",
}) {
    const { colors } = useTheme();
    const [currentDate, setCurrentDate] = useState(
        value || new Date()
    );


    const calendarDays = useMemo(() => {
        return generateCalendar(
            currentDate.getFullYear(),
            currentDate.getMonth()
        );
    }, [currentDate]);

    const previousMonth = () => {
        setCurrentDate(
            new Date(
                currentDate.getFullYear(),
                currentDate.getMonth() - 1,
                1
            )
        );
    };

    const nextMonth = () => {
        setCurrentDate(
            new Date(
                currentDate.getFullYear(),
                currentDate.getMonth() + 1,
                1
            )
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.card }]}>

            <CalendarHeader
                currentDate={currentDate}
                onPreviousMonth={previousMonth}
                onNextMonth={nextMonth}
                primaryColor={primaryColor}
            />

            {/* Week Days */}

            <View style={styles.weekContainer}>
                {weekDays.map((day) => (
                    <Text
                        key={day}
                        style={[styles.weekText, { color: colors.textSecondary }]}
                    >
                        {day}
                    </Text>
                ))}
            </View>

            {/* Calendar */}

            <View style={styles.daysContainer}>
                {calendarDays.map((item, index) => (
                    <View
                        key={index}
                        style={styles.dayWrapper}
                    >
                        <CalendarDay
                            item={item}
                            selectedDate={value}
                            minDate={minDate}
                            onSelectDate={onDateSelect}
                            primaryColor={primaryColor}
                        />
                    </View>
                ))}
            </View>

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 20,
        elevation: 3,
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 8,
        shadowOffset: {
            width: 0,
            height: 3,
        },
    },

    weekContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 15,
    },

    weekText: {
        width: "14.28%",
        textAlign: "center",
        fontWeight: "700",
        color: "#6B7280",
    },

    daysContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
    },

    dayWrapper: {
        width: "14.28%",
        alignItems: "center",
    },
});