import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { TrackedTouchableOpacity as TouchableOpacity } from "../TrackedTouchable";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function CalendarHeader({
  currentDate,
  onPreviousMonth,
  onNextMonth,
  primaryColor = "#eab308",
}) {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.iconButton, { backgroundColor: colors.background }]}
        onPress={onPreviousMonth}
        activeOpacity={0.7}
      >
        <Ionicons
          name="chevron-back"
          size={24}
          color={primaryColor}
        />
      </TouchableOpacity>

      <Text style={[styles.monthText, { color: colors.text }]}>
        {months[currentDate.getMonth()]} {currentDate.getFullYear()}
      </Text>

      <TouchableOpacity
        style={[styles.iconButton, { backgroundColor: colors.background }]}
        onPress={onNextMonth}
        activeOpacity={0.7}
      >
        <Ionicons
          name="chevron-forward"
          size={24}
          color={primaryColor}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },

  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
  },

  monthText: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },
});