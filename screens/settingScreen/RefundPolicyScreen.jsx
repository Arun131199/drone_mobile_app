import { Ionicons } from "@expo/vector-icons";
import { Linking, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";

// Same wording as https://www.vayuratha.com/refund_policy (vayu_static RefundPolicy.tsx).
// When the website policy changes, update this screen too.
const GOLD = "#eab308";
const EFFECTIVE_DATE = "18/06/2026";
const CONTACT_EMAIL = "vayurathaexpotainment@gmail.com";

const SECTIONS = [
    {
        icon: "school-outline",
        title: "1. Training Courses – No Refund Policy",
        intro: "No refunds will be provided for any training course offered by Vayuratha Private Limited, including but not limited to:",
        bullets: [
            "DGCA Approved Remote Pilot Training Programs",
            "Application-Based Drone Training Courses",
            "Drone Survey & Mapping Courses",
            "Agricultural Drone Training Courses",
            "Aerial Cinematography Courses",
            "Professional Drone Technology Programs",
            "Online Drone Training Courses",
            "Any other course listed on our website",
        ],
        warning: "Once a candidate has successfully completed the payment process, the paid amount shall be considered non-refundable under any circumstances.",
    },
    {
        icon: "calendar-outline",
        title: "2. Course Validity & Rescheduling",
        paragraphs: [
            "Candidates who have paid for any course but are unable to attend the scheduled batch may avail the same course within 365 days (1 Year) from the date of payment, subject to batch availability and prior coordination with the Vayuratha team.",
            "The paid fee can be utilized for attending the enrolled course during this validity period but cannot be converted into a refund.",
        ],
    },
    {
        icon: "cube-outline",
        title: "3. Product Refund Eligibility",
        paragraphs: [
            "The refund policy is applicable only for specific physical products, components, or accessories purchased directly through the Vayuratha website.",
            "Refunds or replacements for eligible products may be considered only in the following cases:",
        ],
        bullets: [
            "Product received is damaged during transit",
            "Incorrect product delivered",
            "Manufacturing defect identified upon delivery",
        ],
        after: "Any refund or replacement request must be submitted within 7 days of delivery along with supporting evidence such as photographs or videos.",
    },
    {
        icon: "ban-outline",
        title: "4. Non-Refundable Products",
        intro: "Refunds shall not be applicable for:",
        bullets: [
            "Digital products",
            "Downloadable content",
            "Training materials",
            "Course registrations",
            "Workshop registrations",
            "Online learning programs",
            "Certification fees",
            "Service fees",
        ],
    },
];

export default function RefundPolicyScreen({ navigation }) {
    const { isDark, colors } = useTheme();
    const text = colors.text;
    const sub = colors.textSecondary;

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={colors.background} />

            <View style={[styles.header, { borderBottomColor: colors.border }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton} activeOpacity={0.7}>
                    <Ionicons name="chevron-back" size={24} color={text} />
                    <Text style={[styles.headerTitle, { color: text }]}>Refund Policy</Text>
                </TouchableOpacity>
                <View style={styles.headerBadge}>
                    <Text style={styles.headerBadgeText}>Effective {EFFECTIVE_DATE}</Text>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <View style={styles.hero}>
                    <View style={styles.heroIcon}>
                        <Ionicons name="receipt-outline" size={38} color={GOLD} />
                    </View>
                    <Text style={[styles.heroTitle, { color: text }]}>Refund Policy</Text>
                    <Text style={[styles.heroSub, { color: sub }]}>Product Refunds & Course Payment Policy</Text>
                </View>

                <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <View style={styles.cardHeader}>
                        <Ionicons name="shield-checkmark-outline" size={22} color={GOLD} />
                        <Text style={[styles.cardTitle, { color: text }]}>Refund Policy</Text>
                    </View>
                    <Text style={[styles.paragraph, { color: sub }]}>
                        At Vayuratha Private Limited, we are committed to providing quality drone training,
                        certification programs, and drone-related products. Please read our refund policy
                        carefully before making any purchase.
                    </Text>
                </View>

                {SECTIONS.map((s) => (
                    <View key={s.title} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <View style={styles.cardHeader}>
                            <Ionicons name={s.icon} size={22} color={GOLD} />
                            <Text style={[styles.cardTitle, styles.cardTitleGold]}>{s.title}</Text>
                        </View>
                        {s.intro ? <Text style={[styles.paragraph, { color: sub }]}>{s.intro}</Text> : null}
                        {(s.paragraphs || []).map((p) => (
                            <Text key={p} style={[styles.paragraph, { color: sub }]}>{p}</Text>
                        ))}
                        {(s.bullets || []).map((b) => (
                            <View key={b} style={styles.bulletRow}>
                                <View style={styles.bulletDot} />
                                <Text style={[styles.bulletText, { color: text }]}>{b}</Text>
                            </View>
                        ))}
                        {s.after ? <Text style={[styles.paragraph, styles.after, { color: sub }]}>{s.after}</Text> : null}
                        {s.warning ? (
                            <View style={styles.warningBox}>
                                <Ionicons name="alert-circle" size={18} color="#DC2626" />
                                <Text style={styles.warningText}>{s.warning}</Text>
                            </View>
                        ) : null}
                    </View>
                ))}

                <View style={[styles.card, styles.contactCard]}>
                    <View style={styles.cardHeader}>
                        <Ionicons name="mail-outline" size={22} color={GOLD} />
                        <Text style={[styles.cardTitle, { color: text }]}>5. Contact Us</Text>
                    </View>
                    <Text style={[styles.paragraph, { color: sub }]}>
                        For product-related refund requests or support, please contact:
                    </Text>
                    <Text style={[styles.contactLine, { color: text }]}>Vayuratha Private Limited</Text>
                    <TouchableOpacity onPress={() => Linking.openURL(`mailto:${CONTACT_EMAIL}`)}>
                        <Text style={styles.link}>Email: {CONTACT_EMAIL}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => Linking.openURL("https://www.vayuratha.com/refund_policy")}>
                        <Text style={styles.link}>Website: www.vayuratha.com</Text>
                    </TouchableOpacity>
                    <View style={styles.noteBox}>
                        <Text style={styles.noteText}>
                            By making a purchase through our website, you acknowledge and agree to the terms
                            outlined in this Refund Policy.
                        </Text>
                    </View>
                </View>

                <Text style={[styles.footer, { color: sub }]}>© 2026 Vayuratha Private Limited</Text>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
    },
    backButton: { flexDirection: "row", alignItems: "center", gap: 6 },
    headerTitle: { fontSize: 18, fontWeight: "700" },
    headerBadge: { backgroundColor: "rgba(234,179,8,0.15)", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
    headerBadgeText: { fontSize: 11, fontWeight: "700", color: "#A16207" },
    content: { padding: 16, paddingBottom: 40, gap: 14 },
    hero: { alignItems: "center", paddingVertical: 12, gap: 6 },
    heroIcon: {
        width: 76,
        height: 76,
        borderRadius: 38,
        backgroundColor: "rgba(234,179,8,0.15)",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 6,
    },
    heroTitle: { fontSize: 24, fontWeight: "800" },
    heroSub: { fontSize: 14, textAlign: "center" },
    card: { borderWidth: 1, borderRadius: 16, padding: 16, gap: 10 },
    cardHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
    cardTitle: { fontSize: 16, fontWeight: "800", flex: 1 },
    cardTitleGold: { color: "#CA8A04" },
    paragraph: { fontSize: 14, lineHeight: 22 },
    after: { marginTop: 4 },
    bulletRow: { flexDirection: "row", alignItems: "flex-start", gap: 10, paddingLeft: 4 },
    bulletDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: GOLD, marginTop: 8 },
    bulletText: { fontSize: 14, lineHeight: 21, flex: 1 },
    warningBox: {
        flexDirection: "row",
        gap: 8,
        backgroundColor: "rgba(220,38,38,0.08)",
        borderWidth: 1,
        borderColor: "rgba(220,38,38,0.25)",
        borderRadius: 12,
        padding: 12,
        marginTop: 4,
    },
    warningText: { flex: 1, fontSize: 13.5, lineHeight: 20, color: "#DC2626", fontWeight: "600" },
    contactCard: { backgroundColor: "rgba(234,179,8,0.08)", borderColor: "rgba(234,179,8,0.3)" },
    contactLine: { fontSize: 14, fontWeight: "600" },
    link: { fontSize: 14, color: "#CA8A04", fontWeight: "600" },
    noteBox: { backgroundColor: "rgba(234,179,8,0.12)", borderRadius: 12, padding: 12, marginTop: 4 },
    noteText: { fontSize: 13.5, lineHeight: 20, color: "#A16207" },
    footer: { textAlign: "center", fontSize: 12, marginTop: 8 },
});
