import { useEffect, useRef } from "react";
import { Alert, Animated, Text, View, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function Toast({ visible, message, type = "success", onHide }) {
    const slideAnim = useRef(new Animated.Value(100)).current;

    useEffect(() => {
        if (!visible) return;

        Animated.spring(slideAnim, {
            toValue: 0,
            useNativeDriver: true,
            friction: 8,
        }).start();

        const timer = setTimeout(() => {
            Animated.timing(slideAnim, {
                toValue: 100,
                duration: 250,
                useNativeDriver: true,
            }).start(() => onHide?.());
        }, 2500);

        return () => clearTimeout(timer);
    }, [visible]);

    if (!visible) return null;

    const isSuccess = type === "success";

    return (
        <Animated.View
            style={[
                styles.container,
                { transform: [{ translateY: slideAnim }] },
            ]}
        >
            <View style={[styles.toast, isSuccess ? styles.toastSuccess : styles.toastError]}>
                <Ionicons
                    name={isSuccess ? "checkmark-circle" : "alert-circle"}
                    size={22}
                    color="#fff"
                />
                <Text style={styles.message} numberOfLines={2}>{message}</Text>
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: "absolute",
        bottom: 40,
        left: 16,
        right: 16,
        zIndex: 999,
    },
    toast: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        borderRadius: 14,
        paddingVertical: 14,
        paddingHorizontal: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
        elevation: 8,
    },
    toastSuccess: {
        backgroundColor: "#16A34A",
    },
    toastError: {
        backgroundColor: "#DC2626",
    },
    message: {
        color: "#fff",
        fontSize: 14,
        fontWeight: "600",
        flex: 1,
    },
});
// Many screens call Toast.alert(title, message, buttons); it shows a normal popup.
Toast.alert = (title, message, buttons, options) => Alert.alert(title, message, buttons, options);
