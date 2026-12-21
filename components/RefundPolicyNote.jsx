import { StyleSheet, Text } from "react-native";
import { useNavigation } from "@react-navigation/native";

/**
 * "By paying, you agree to our Refund Policy." shown next to every pay button.
 * Tapping the link opens the in-app Refund Policy screen.
 * onBeforeOpen: close a sheet or modal first, so the policy screen is not hidden behind it.
 */
export default function RefundPolicyNote({ prefix = "By paying, you agree to our", onBeforeOpen, style, color = "#64748B" }) {
    const navigation = useNavigation();

    const open = () => {
        onBeforeOpen?.();
        navigation.navigate("RefundPolicy");
    };

    return (
        <Text style={[styles.note, { color }, style]}>
            {prefix}{" "}
            <Text style={styles.link} onPress={open} accessibilityRole="link" suppressHighlighting>
                Refund Policy
            </Text>
            .
        </Text>
    );
}

const styles = StyleSheet.create({
    note: { fontSize: 12.5, lineHeight: 18, textAlign: "center" },
    link: { color: "#CA8A04", fontWeight: "700", textDecorationLine: "underline" },
});
