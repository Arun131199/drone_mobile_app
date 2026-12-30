import { useEffect, useRef, useState } from "react";
import { AppState, Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { isAppLockOn, onAppLockChange, setAppLockOn } from "../utils/appLock";
import { authenticateWithBiometrics, phoneHasScreenLock } from "../utils/biometricAuth";
import { createLockController } from "../utils/lockController";

// Without any screen lock on the phone nobody could ever pass, so the app lock is switched off instead
const authenticate = async () => {
    if (await phoneHasScreenLock()) return authenticateWithBiometrics();
    await setAppLockOn(false);
    return true;
};

/** Covers the app while it is locked. The page below stays as it was, so a payment or a half-filled form is not lost. */
export default function AppLock() {
    const [{ locked, asking }, setState] = useState({ locked: false, asking: false });
    const controller = useRef(null);

    useEffect(() => {
        const lock = createLockController({ authenticate, onChange: setState });
        controller.current = lock;
        isAppLockOn().then(lock.start).catch(() => {});
        const changed = onAppLockChange(lock.setEnabled);
        const appState = AppState.addEventListener("change", lock.appState);
        return () => {
            changed.remove();
            appState.remove();
        };
    }, []);

    if (!locked) return null;

    return (
        <Modal visible animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={() => {}}>
            <View style={styles.screen}>
                <Ionicons name="lock-closed" size={64} color="#eab308" />
                <Text style={styles.title}>Vayuratha is locked</Text>
                <Text style={styles.note}>{asking ? "Checking..." : "Use your fingerprint, face or phone PIN to open it"}</Text>
                {!asking && (
                    <TouchableOpacity style={styles.button} activeOpacity={0.8} onPress={() => controller.current?.unlock()}>
                        <Text style={styles.buttonText}>Unlock</Text>
                    </TouchableOpacity>
                )}
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: "#0F172A", alignItems: "center", justifyContent: "center", padding: 32 },
    title: { color: "#FFFFFF", fontSize: 19, fontWeight: "800", marginTop: 20 },
    note: { color: "#94A3B8", fontSize: 14, textAlign: "center", marginTop: 8 },
    button: { marginTop: 24, backgroundColor: "#eab308", borderRadius: 13, paddingHorizontal: 36, paddingVertical: 13 },
    buttonText: { color: "#1F2937", fontSize: 15, fontWeight: "800" },
});
