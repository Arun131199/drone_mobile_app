import { useEffect, useRef, useState } from "react";
import { AppState, Linking, Modal, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import * as Application from "expo-application";
import { Ionicons } from "@expo/vector-icons";
import api from "../service/api";
import { useTheme } from "../contexts/ThemeContext";

const PACKAGE = "com.arun1311.vayurathaecom";
// Coming back from a UPI app takes minutes: never cover a payment that is still being confirmed
const RECHECK_AFTER_MS = 30 * 60 * 1000;

const openStore = () =>
    Linking.openURL(`market://details?id=${PACKAGE}`).catch(() =>
        Linking.openURL(`https://play.google.com/store/apps/details?id=${PACKAGE}`).catch(() => { })
    );

/**
 * Covers the app when this build is older than the one set in the dashboard (Web Settings > App update).
 * If the server cannot be reached the app opens as usual.
 */
export default function AppUpdateGate() {
    const [mustUpdate, setMustUpdate] = useState(false);
    const leftAt = useRef(null);
    const { isDark, colors } = useTheme();

    useEffect(() => {
        const build = Number(Application.nativeBuildVersion);
        if (Platform.OS !== "android" || !build) return undefined;

        const check = () =>
            api.get("/v1/app-config")
                .then((res) => setMustUpdate(build < (Number(res.data?.data?.minCustomerBuild) || 0)))
                .catch(() => { });
        check();

        const subscription = AppState.addEventListener("change", (state) => {
            if (state === "background") leftAt.current = Date.now();
            else if (state === "active" && leftAt.current && Date.now() - leftAt.current > RECHECK_AFTER_MS) check();
        });
        return () => subscription.remove();
    }, []);

    return (
        <Modal visible={mustUpdate} animationType="fade" onRequestClose={() => { }}>
            <View style={[styles.root, { backgroundColor: isDark ? colors.background : "#FFFFFF" }]}>
                <View style={styles.icon}>
                    <Ionicons name="cloud-download-outline" size={44} color="#0F172A" />
                </View>
                <Text style={[styles.title, { color: isDark ? colors.text : "#0F172A" }]}>Please update the app</Text>
                <Text style={[styles.text, { color: isDark ? colors.textSecondary : "#475569" }]}>
                    This version is too old to use. Get the new one from Google Play. Your account, cart and orders stay as they are.
                </Text>
                <TouchableOpacity style={styles.button} onPress={openStore} activeOpacity={0.85} accessibilityRole="button">
                    <Text style={styles.buttonText}>Update now</Text>
                </TouchableOpacity>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, alignItems: "center", justifyContent: "center", padding: 28 },
    icon: { width: 96, height: 96, borderRadius: 48, backgroundColor: "#eab308", alignItems: "center", justifyContent: "center" },
    title: { fontSize: 24, fontWeight: "800", marginTop: 24, textAlign: "center" },
    text: { fontSize: 15, lineHeight: 22, marginTop: 10, textAlign: "center", maxWidth: 340 },
    button: { marginTop: 28, height: 52, width: "100%", maxWidth: 340, borderRadius: 14, backgroundColor: "#eab308", alignItems: "center", justifyContent: "center" },
    buttonText: { fontSize: 16, fontWeight: "800", color: "#0F172A" },
});
