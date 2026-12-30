import { useEffect, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../contexts/ThemeContext";

let openDialog = null; // set while the host below is on screen

/**
 * A popup in the app's own look, callable from anywhere.
 * buttons: [{ text, onPress, style: "cancel" | "destructive" }], at most two. Without buttons it shows OK.
 * tone: "danger" makes the icon red.
 */
export const showDialog = (dialog) => openDialog?.(dialog);

/** Asks the customer to log in. params go to the Login page, for example { returnTo: "Events" }. */
export const showLoginDialog = (message, params) => showDialog({ login: true, params, message });

export default function AppDialogHost({ onLogin }) {
    const { colors } = useTheme();
    const [dialog, setDialog] = useState(null);

    useEffect(() => {
        openDialog = setDialog;
        return () => {
            openDialog = null;
        };
    }, []);

    if (!dialog) return null;

    const { title, message, icon, tone, buttons } = dialog.login
        ? {
              title: "Login needed",
              message: dialog.message,
              icon: "lock-closed-outline",
              buttons: [{ text: "Not now", style: "cancel" }, { text: "Log in", onPress: () => onLogin(dialog.params) }],
          }
        : dialog;
    const actions = buttons?.length ? buttons : [{ text: "OK" }];
    const danger = tone === "danger";

    const press = (action) => {
        setDialog(null);
        action?.onPress?.();
    };
    const dismiss = () => press(actions.find((a) => a.style === "cancel"));

    return (
        <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={dismiss}>
            <View style={styles.backdrop}>
                <Pressable style={StyleSheet.absoluteFill} onPress={dismiss} accessibilityLabel="Close" />
                <View style={[styles.card, { backgroundColor: colors.card }]} accessibilityViewIsModal accessibilityRole="alert">
                    <View style={[styles.icon, danger && styles.iconDanger]}>
                        <Ionicons name={icon ?? "information-circle-outline"} size={30} color={danger ? "#DC2626" : "#A16207"} />
                    </View>
                    <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
                    {!!message && <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text>}
                    <View style={styles.actions}>
                        {actions.map((action) => (
                            <TouchableOpacity
                                key={action.text}
                                activeOpacity={0.8}
                                onPress={() => press(action)}
                                style={[
                                    styles.button,
                                    action.style === "cancel" && [styles.cancel, { borderColor: colors.border }],
                                    action.style === "destructive" && styles.destructive,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.buttonText,
                                        action.style === "cancel" && { color: colors.text },
                                        action.style === "destructive" && styles.destructiveText,
                                    ]}
                                >
                                    {action.text}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: { flex: 1, backgroundColor: "rgba(15,23,42,0.6)", alignItems: "center", justifyContent: "center", padding: 28 },
    card: { width: "100%", maxWidth: 360, borderRadius: 24, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 18, alignItems: "center" },
    icon: { width: 64, height: 64, borderRadius: 32, backgroundColor: "#FEF3C7", alignItems: "center", justifyContent: "center", marginBottom: 14 },
    iconDanger: { backgroundColor: "#FEE2E2" },
    title: { fontSize: 19, fontWeight: "800", textAlign: "center" },
    message: { fontSize: 14, lineHeight: 20, textAlign: "center", marginTop: 6 },
    actions: { flexDirection: "row", gap: 10, marginTop: 20, alignSelf: "stretch" },
    button: { flex: 1, minHeight: 46, borderRadius: 13, paddingHorizontal: 8, backgroundColor: "#EAB308", alignItems: "center", justifyContent: "center" },
    cancel: { backgroundColor: "transparent", borderWidth: 1.5 },
    destructive: { backgroundColor: "#EF4444" },
    buttonText: { fontSize: 15, fontWeight: "800", color: "#1F2937", textAlign: "center" },
    destructiveText: { color: "#FFFFFF" },
});
