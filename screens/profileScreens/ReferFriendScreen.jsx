import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Share,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { getMyReferral } from "../../service/referralApi";
import { Analytics } from "../../service/analytics";

const WEBSITE_BASE_URL = "https://play.google.com/store/apps/details?id=com.arun1311.vayurathaecom&pcampaignid=web_share";

export default function ReferFriendScreen({ navigation }) {
    const currentUser = useSelector((state) => state.auth.user);
    const [code, setCode] = useState("");
    const [count, setCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [copied, setCopied] = useState(false);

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

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#eab308" />
            </View>
        );
    }



    return (
        <View style={styles.container}>
            <TouchableOpacity onPress={() => {
                Analytics.logButton("refer_friend_back");
                navigation.goBack();
            }}
                style={styles.back}
            >
                <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>

            <Ionicons name="gift-outline" size={72} color="#eab308" style={styles.icon} />
            <Text style={styles.title}>Refer a Friend</Text>
            <Text style={styles.subtitle}>
                Share your code with friends. They sign up with it, and you both get rewarded.
            </Text>

            <View style={styles.codeBox}>
                <Text style={styles.codeLabel}>Your referral code</Text>
                <Text style={styles.code}>{code}</Text>
                <TouchableOpacity onPress={handleCopy} style={styles.copyBtn}>
                    <Ionicons name={copied ? "checkmark" : "copy-outline"} size={18} color="#0F172A" />
                    <Text style={styles.copyText}>{copied ? "Copied" : "Copy"}</Text>
                </TouchableOpacity>
            </View>

            <Text style={styles.count}>Friends joined: {count}</Text>

            <TouchableOpacity onPress={handleShare} style={styles.shareBtn} activeOpacity={0.8}>
                <Ionicons name="share-social-outline" size={20} color="#fff" />
                <Text style={styles.shareText}>Invite Friends</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#0F172A", padding: 24, paddingTop: 56, alignItems: "center" },
    center: { flex: 1, backgroundColor: "#0F172A", justifyContent: "center", alignItems: "center" },
    back: { position: "absolute", top: 52, left: 20 },
    icon: { marginTop: 24 },
    title: { color: "#fff", fontSize: 24, fontWeight: "700", marginTop: 16 },
    subtitle: { color: "#94A3B8", fontSize: 14, textAlign: "center", marginTop: 8, marginBottom: 28 },
    codeBox: { width: "100%", backgroundColor: "#1E293B", borderRadius: 16, padding: 20, alignItems: "center" },
    codeLabel: { color: "#94A3B8", fontSize: 13 },
    code: { color: "#eab308", fontSize: 30, fontWeight: "800", letterSpacing: 4, marginVertical: 10 },
    copyBtn: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#eab308", paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 },
    copyText: { color: "#0F172A", fontWeight: "700" },
    count: { color: "#fff", fontSize: 15, marginTop: 20 },
    shareBtn: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#eab308", paddingHorizontal: 28, paddingVertical: 14, borderRadius: 12, marginTop: 28 },
    shareText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});