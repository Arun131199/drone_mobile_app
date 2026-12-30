import { useEffect, useState } from "react";
import { Linking, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import { useSelector } from "react-redux";
import {
    TrackedTouchableOpacity as TouchableOpacity,
    TrackedSwitch as Switch,
    trackAction,
} from "../../components/TrackedTouchable";
import { showDialog } from "../../components/AppDialog";
import { useTheme } from "../../contexts/ThemeContext";
import { isAppLockOn, setAppLockOn } from "../../utils/appLock";
import { checkBiometricSupport, authenticateWithBiometrics } from "../../utils/biometricAuth";

const GOLD = "#eab308";
const DARK_TEXT = "#1F2937";
// The address on the public "Delete your account" page
const DELETE_EMAIL = "vayurathaexpotainment@gmail.com";

const HELP = [
    { title: "Rate the app", icon: "star-outline", screen: "RateMyApp" },
    { title: "User guide", icon: "book-outline", screen: "UserGuide" },
];
const POLICIES = [
    { title: "Privacy Policy", icon: "shield-checkmark-outline", screen: "PrivacyPolicy" },
    { title: "Terms & Conditions", icon: "document-text-outline", screen: "TermsAndCondition" },
    { title: "Refund Policy", icon: "receipt-outline", screen: "RefundPolicy" },
];

/** Name, notifications and logout are on the Profile page; this page has only what is not there. */
export default function SettingsScreen({ navigation }) {
    const { colors } = useTheme();
    const user = useSelector((state) => state.auth.user);
    const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
    const [appLock, setAppLock] = useState(false);

    useEffect(() => {
        isAppLockOn().then(setAppLock).catch(() => {});
    }, []);

    const handleAppLock = async (value) => {
        if (value) {
            if (!(await checkBiometricSupport())) {
                showDialog({
                    title: "Not available",
                    message: "Set up a fingerprint or face unlock in your phone's settings first.",
                    icon: "finger-print-outline",
                });
                return;
            }
            if (!(await authenticateWithBiometrics())) {
                showDialog({ title: "Not verified", message: "App lock was not turned on. Please try again.", icon: "finger-print-outline" });
                return;
            }
        }
        setAppLock(value);
        await setAppLockOn(value);
    };

    const emailDeleteRequest = () => {
        const body = `Please delete my Vayuratha account.\n\nMobile number: ${user?.mobile || ""}\nEmail: ${user?.email || ""}`;
        Linking.openURL(`mailto:${DELETE_EMAIL}?subject=${encodeURIComponent("Delete my account")}&body=${encodeURIComponent(body)}`).catch(() =>
            showDialog({
                title: "No email app found",
                message: `Please write to ${DELETE_EMAIL} with the subject "Delete my account" and your mobile number.`,
                icon: "mail-outline",
            })
        );
    };

    const handleDeleteAccount = () =>
        showDialog({
            title: "Delete your account?",
            message: "Send us the email that opens next. We check that the account is yours, then delete it. This can't be undone.",
            icon: "trash-outline",
            tone: "danger",
            buttons: [
                { text: "Keep account", style: "cancel", onPress: trackAction("account_delete_cancel") },
                { text: "Send email", style: "destructive", onPress: trackAction("account_delete_confirm", emailDeleteRequest) },
            ],
        });

    const cardStyle = [styles.card, { backgroundColor: colors.card, borderColor: colors.border }];

    const renderLinks = (heading, links) => (
        <>
            <Text style={[styles.section, { color: colors.textSecondary }]}>{heading}</Text>
            <View style={cardStyle}>
                {links.map((item, index) => (
                    <TouchableOpacity
                        key={item.screen}
                        activeOpacity={0.7}
                        onPress={() => navigation.navigate(item.screen)}
                        style={[styles.row, index > 0 && [styles.divider, { borderTopColor: colors.border }]]}
                    >
                        <View style={styles.icon}>
                            <Ionicons name={item.icon} size={19} color="#A16207" />
                        </View>
                        <Text style={[styles.rowTitle, { color: colors.text }]}>{item.title}</Text>
                        <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
                    </TouchableOpacity>
                ))}
            </View>
        </>
    );

    return (
        <SafeAreaView edges={["top"]} style={styles.safeArea}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back} hitSlop={8} accessibilityLabel="Go back">
                    <Ionicons name="arrow-back" size={22} color={DARK_TEXT} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Settings</Text>
            </View>

            <ScrollView
                style={[styles.body, { backgroundColor: colors.background }]}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <Text style={[styles.section, { color: colors.textSecondary }]}>SECURITY</Text>
                <View style={cardStyle}>
                    <View style={styles.row}>
                        <View style={styles.icon}>
                            <Ionicons name="finger-print" size={19} color="#A16207" />
                        </View>
                        <View style={styles.rowText}>
                            <Text style={[styles.rowTitle, { color: colors.text }]}>App lock</Text>
                            <Text style={[styles.rowNote, { color: colors.textSecondary }]}>Asks for your fingerprint or face when you open the app, or come back after 1 minute</Text>
                        </View>
                        <Switch value={appLock} onValueChange={handleAppLock} accessibilityLabel="App lock" />
                    </View>
                </View>

                {renderLinks("HELP", HELP)}
                {renderLinks("POLICIES", POLICIES)}

                {isLoggedIn && (
                    <>
                        <Text style={[styles.section, { color: colors.textSecondary }]}>ACCOUNT</Text>
                        <View style={cardStyle}>
                            <TouchableOpacity style={styles.row} activeOpacity={0.7} onPress={handleDeleteAccount}>
                                <View style={[styles.icon, styles.iconDanger]}>
                                    <Ionicons name="trash-outline" size={19} color="#DC2626" />
                                </View>
                                <Text style={[styles.rowTitle, styles.dangerText]}>Delete account</Text>
                                <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
                            </TouchableOpacity>
                        </View>
                    </>
                )}

                <Text style={[styles.version, { color: colors.textSecondary }]}>Version {Constants.expoConfig?.version ?? "1.0.0"}</Text>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: GOLD },
    header: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 16 },
    back: {
        width: 38,
        height: 38,
        borderRadius: 19,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(255,255,255,0.35)",
    },
    headerTitle: { fontSize: 19, fontWeight: "800", color: DARK_TEXT },
    body: { flex: 1, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
    content: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 48 },
    section: { fontSize: 12, fontWeight: "800", letterSpacing: 0.8, marginTop: 20, marginBottom: 8, marginLeft: 4 },
    card: { borderRadius: 18, borderWidth: 1, overflow: "hidden" },
    row: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 13, minHeight: 58 },
    divider: { borderTopWidth: StyleSheet.hairlineWidth },
    rowText: { flex: 1 },
    rowTitle: { flex: 1, fontSize: 15, fontWeight: "600" },
    rowNote: { fontSize: 12.5, marginTop: 2 },
    icon: { width: 34, height: 34, borderRadius: 11, backgroundColor: "#FEF3C7", alignItems: "center", justifyContent: "center" },
    iconDanger: { backgroundColor: "#FEE2E2" },
    dangerText: { color: "#DC2626" },
    version: { textAlign: "center", fontSize: 12, marginTop: 24 },
});
