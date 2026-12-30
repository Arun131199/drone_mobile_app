import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    Share,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useSelector } from "react-redux";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { getMyReferral } from "../../service/referralApi";
import { Analytics } from "../../service/analytics";
import { useTheme } from "../../contexts/ThemeContext";

const GOLD = "#eab308";
const DARK_TEXT = "#1F2937";
const STEPS = ["Share your code", "Your friend signs up with it", "You both get the reward"];

const WEBSITE_BASE_URL = "https://play.google.com/store/apps/details?id=com.arun1311.vayurathaecom&pcampaignid=web_share";

export default function ReferFriendScreen({ navigation }) {
    const currentUser = useSelector((state) => state.auth.user);
    const [code, setCode] = useState("");
    const [count, setCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [copied, setCopied] = useState(false);
    const { colors } = useTheme();

    useEffect(() => {
        const load = async () => {
            try {
                const res = await getMyReferral(currentUser.id);

                if (res?.success) {
                    setCode(res.data.code);
                    setCount(res.data.referralCount);

                    Analytics.logEvent("referral_data_loaded", {
                        referral_count: res.data.referralCount,
                    });
                } else {
                    Analytics.logEvent("referral_data_load_failed");
                }
            } catch (error) {
                console.error("Failed to load referral:", error);
                Analytics.logEvent("referral_data_load_failed");
            } finally {
                setLoading(false);
            }
        };
        if (currentUser?.id) load();
        else navigation.replace("Login", { returnTo: "ReferFriend" }); // opened from a notification while signed out
    }, [currentUser?.id]);

    const handleShare = async () => {
        try {
            Analytics.logButton("share_referral");

            const result = await Share.share({
                title: "Join Vayuratha",
                message:
                    `Join me on Vayuratha! Use my referral code ${code} while signing up.\n\n` +
                    `${WEBSITE_BASE_URL}`,
            });

            if (result.action === Share.sharedAction) {
                Analytics.logEvent("referral_share_success");
            }
        } catch (error) {
            console.error("Share failed:", error);
            Analytics.logEvent("referral_share_failed");
        }
    };

    const handleCopy = async () => {
        try {
            await Clipboard.setStringAsync(code);
            setCopied(true);

            Analytics.logButton("copy_referral_code");

            setTimeout(() => setCopied(false), 2000);
        } catch (error) {
            Analytics.logEvent("referral_copy_failed");
        }
    };
    
    useEffect(() => {
        Analytics.logScreen("refer_friend_screen");
    }, []);

    const goBack = () => {
        Analytics.logButton("refer_friend_back");
        navigation.goBack();
    };
    const cardStyle = [styles.card, { backgroundColor: colors.card, borderColor: colors.border }];

    return (
        <SafeAreaView edges={["top"]} style={styles.safeArea}>
            <View style={styles.header}>
                <TouchableOpacity onPress={goBack} style={styles.back} hitSlop={8} accessibilityLabel="Go back">
                    <Ionicons name="arrow-back" size={22} color={DARK_TEXT} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Refer a Friend</Text>
            </View>

            {loading ? (
                <View style={[styles.center, { backgroundColor: colors.background }]}>
                    <ActivityIndicator size="large" color={GOLD} />
                </View>
            ) : (
                <ScrollView
                    style={{ backgroundColor: colors.background }}
                    contentContainerStyle={styles.content}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.hero}>
                        <Ionicons name="gift-outline" size={60} color={DARK_TEXT} />
                        <Text style={styles.heroTitle}>Invite friends, both get rewarded</Text>
                    </View>

                    <View style={[cardStyle, styles.codeCard]}>
                        {code ? (
                            <View style={styles.codeBox}>
                                <Text style={[styles.codeLabel, { color: colors.textSecondary }]}>Your referral code</Text>
                                <Text style={styles.code} numberOfLines={1} adjustsFontSizeToFit>{code}</Text>
                                <TouchableOpacity onPress={handleCopy} style={styles.copyBtn} activeOpacity={0.8}>
                                    <Ionicons name={copied ? "checkmark" : "copy-outline"} size={17} color={DARK_TEXT} />
                                    <Text style={styles.copyText}>{copied ? "Copied" : "Copy"}</Text>
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <Text style={[styles.missing, { color: colors.textSecondary }]}>
                                Your code could not be loaded. Please check your internet and open this page again.
                            </Text>
                        )}
                    </View>

                    <Text style={[styles.section, { color: colors.textSecondary }]}>HOW IT WORKS</Text>
                    <View style={cardStyle}>
                        {STEPS.map((step, index) => (
                            <View key={step} style={[styles.step, index > 0 && [styles.divider, { borderTopColor: colors.border }]]}>
                                <View style={styles.stepNumber}>
                                    <Text style={styles.stepNumberText}>{index + 1}</Text>
                                </View>
                                <Text style={[styles.stepText, { color: colors.text }]}>{step}</Text>
                            </View>
                        ))}
                    </View>

                    <View style={[cardStyle, styles.joined]}>
                        <Text style={[styles.joinedText, { color: colors.text }]}>Friends joined</Text>
                        <Text style={styles.joinedCount}>{count}</Text>
                    </View>

                    {!!code && (
                        <TouchableOpacity onPress={handleShare} style={styles.shareBtn} activeOpacity={0.8}>
                            <Ionicons name="share-social-outline" size={20} color={DARK_TEXT} />
                            <Text style={styles.shareText}>Invite friends</Text>
                        </TouchableOpacity>
                    )}
                </ScrollView>
            )}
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
    center: { flex: 1, alignItems: "center", justifyContent: "center" },
    content: { paddingBottom: 48 },
    hero: {
        backgroundColor: GOLD,
        alignItems: "center",
        paddingHorizontal: 24,
        paddingBottom: 72,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    heroTitle: { fontSize: 20, fontWeight: "800", color: DARK_TEXT, textAlign: "center", marginTop: 10 },
    card: { marginHorizontal: 16, borderRadius: 18, borderWidth: 1, overflow: "hidden" },
    codeCard: { marginTop: -48, padding: 16 },
    codeBox: { borderWidth: 2, borderStyle: "dashed", borderColor: GOLD, borderRadius: 14, padding: 14, alignItems: "center" },
    codeLabel: { fontSize: 13 },
    code: { fontSize: 30, fontWeight: "800", letterSpacing: 4, color: "#A16207", marginVertical: 8 },
    copyBtn: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: GOLD, borderRadius: 11, paddingHorizontal: 18, paddingVertical: 9 },
    copyText: { color: DARK_TEXT, fontWeight: "800" },
    missing: { fontSize: 14, lineHeight: 20, textAlign: "center", paddingVertical: 12 },
    section: { fontSize: 12, fontWeight: "800", letterSpacing: 0.8, marginTop: 22, marginBottom: 8, marginLeft: 20 },
    step: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
    divider: { borderTopWidth: StyleSheet.hairlineWidth },
    stepNumber: { width: 28, height: 28, borderRadius: 14, backgroundColor: "#FEF3C7", alignItems: "center", justifyContent: "center" },
    stepNumberText: { color: "#A16207", fontWeight: "800" },
    stepText: { flex: 1, fontSize: 14.5, fontWeight: "600" },
    joined: { marginTop: 14, padding: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    joinedText: { fontSize: 15, fontWeight: "700" },
    joinedCount: { fontSize: 18, fontWeight: "800", color: "#A16207" },
    shareBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        backgroundColor: GOLD,
        margin: 16,
        borderRadius: 14,
        paddingVertical: 14,
    },
    shareText: { color: DARK_TEXT, fontWeight: "800", fontSize: 16 },
});
