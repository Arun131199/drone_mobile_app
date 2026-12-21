import { useState, useRef } from "react";
import { ScrollView, StyleSheet, Text, View, Animated } from "react-native";
import { TrackedTouchableOpacity as TouchableOpacity } from "../../components/TrackedTouchable";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "../../contexts/ThemeContext";

const GuideSection = ({ title, icon, children }) => {
    const { colors } = useTheme();
    const [expanded, setExpanded] = useState(false);
    const rotateAnim = useRef(new Animated.Value(0)).current;

    const toggleExpand = () => {
        setExpanded(!expanded);
        Animated.timing(rotateAnim, {
            toValue: expanded ? 0 : 1,
            duration: 250,
            useNativeDriver: true,
        }).start();
    };

    const rotate = rotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ["0deg", "180deg"],
    });

    return (
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TouchableOpacity onPress={toggleExpand} style={styles.cardHeader} activeOpacity={0.7}>
                <View style={styles.cardHeaderLeft}>
                    <View style={styles.iconWrap}>
                        <Ionicons name={icon} size={20} color="#eab308" />
                    </View>
                    <Text style={[styles.cardTitle, { color: colors.text }]}>{title}</Text>
                </View>
                <Animated.View style={{ transform: [{ rotate }] }}>
                    <Ionicons name="chevron-down" size={20} color={colors.textSecondary} />
                </Animated.View>
            </TouchableOpacity>
            {expanded && <View style={styles.cardBody}>{children}</View>}
        </View>
    );
};

const Step = ({ number, text }) => {
    const { colors } = useTheme();
    return (
        <View style={styles.stepRow}>
            <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{number}</Text>
            </View>
            <Text style={[styles.stepText, { color: colors.textSecondary }]}>{text}</Text>
        </View>
    );
};

export default function UserGuideScreen() {
    const navigation = useNavigation();
    const { colors } = useTheme();

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.header}>
                <TouchableOpacity style={[styles.backButton, { backgroundColor: colors.card }]} onPress={() => navigation.goBack()}>
                    <Ionicons name="chevron-back" size={26} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>User Guide</Text>
                <View style={{ width: 42 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
                <View style={styles.hero}>
                    <Ionicons name="book" size={40} color="#eab308" />
                    <Text style={[styles.heroTitle, { color: colors.text }]}>How to Use Vayuratha</Text>
                    <Text style={[styles.heroSubtitle, { color: colors.textSecondary }]}>
                        A quick walkthrough of everything you can do in the app
                    </Text>
                </View>

                <GuideSection title="Buying a Product" icon="cart">
                    <Step number="1" text="Go to the Store tab and browse drone products or spare parts." />
                    <Step number="2" text="Tap a product to view details, specifications, and reviews." />
                    <Step number="3" text="Tap 'Add to Cart' or 'Buy Now' to proceed." />
                    <Step number="4" text="Select or add a delivery address, then choose Online Payment or Cash on Delivery." />
                    <Step number="5" text="Track your order status anytime from 'My Orders' in your Profile." />
                </GuideSection>

                <GuideSection title="Booking a Service" icon="construct">
                    <Step number="1" text="Go to the Services tab and pick the service you need." />
                    <Step number="2" text="Tap 'Book Now', fill in your details, address, and preferred date/time." />
                    <Step number="3" text="Submit the booking — our team will contact you to confirm." />
                    <Step number="4" text="View your booking status in 'My Orders' in your Profile." />
                </GuideSection>

                <GuideSection title="Enrolling in a Course" icon="school">
                    <Step number="1" text="Go to the Courses section and select a course that interests you." />
                    <Step number="2" text="Review the course details, highlights, and schedule." />
                    <Step number="3" text="Tap 'Enroll Now' and complete the payment." />
                    <Step number="4" text="Track your progress and download your certificate from 'My Courses' once completed." />
                </GuideSection>

                <GuideSection title="RPC (Drone Pilot) Registration" icon="airplane">
                    <Step number="1" text="Tap 'Register Now' on the Home screen banner." />
                    <Step number="2" text="Choose whether the registration is for yourself or someone else." />
                    <Step number="3" text="Fill in your personal and address details, then submit." />
                    <Step number="4" text="Our team will reach out with the next steps for your training." />
                </GuideSection>

                <GuideSection title="Booking an Appointment" icon="calendar">
                    <Step number="1" text="Use 'Book Appointment' from Quick Actions on the Home screen." />
                    <Step number="2" text="Fill in your details, select a service, date, and time." />
                    <Step number="3" text="Confirm the booking — you'll receive an email confirmation." />
                </GuideSection>

                <GuideSection title="Managing Your Account" icon="person-circle">
                    <Step number="1" text="Go to Profile to update your name, email, mobile, or photo." />
                    <Step number="2" text="Manage delivery addresses under 'Address'." />
                    <Step number="3" text="Enable App Lock or Notifications in Settings." />
                    <Step number="4" text="View all your notifications by tapping the bell icon on Home." />
                </GuideSection>

                <GuideSection title="Need More Help?" icon="help-circle">
                    <Text style={[styles.plainText, { color: colors.textSecondary }]}>
                        If you still have questions, reach out to us via Call, WhatsApp, or Email from the Support screen — we're happy to help!
                    </Text>
                </GuideSection>

                <View style={{ height: 20 }} />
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
        paddingVertical: 14,
    },
    backButton: {
        width: 42,
        height: 42,
        borderRadius: 21,
        justifyContent: "center",
        alignItems: "center",
    },
    headerTitle: { fontSize: 18, fontWeight: "700" },
    content: { paddingHorizontal: 16 },
    hero: { alignItems: "center", paddingVertical: 20 },
    heroTitle: { fontSize: 20, fontWeight: "700", marginTop: 12 },
    heroSubtitle: { fontSize: 13, textAlign: "center", marginTop: 6, lineHeight: 19, paddingHorizontal: 20 },
    card: {
        borderRadius: 14,
        borderWidth: 1,
        marginBottom: 12,
        overflow: "hidden",
    },
    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 16,
    },
    cardHeaderLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
    iconWrap: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: "rgba(234,179,8,0.15)",
        justifyContent: "center",
        alignItems: "center",
    },
    cardTitle: { fontSize: 15, fontWeight: "700" },
    cardBody: { paddingHorizontal: 16, paddingBottom: 16, gap: 12 },
    stepRow: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
    stepNumber: {
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: "#eab308",
        justifyContent: "center",
        alignItems: "center",
        marginTop: 1,
    },
    stepNumberText: { color: "#fff", fontSize: 11, fontWeight: "700" },
    stepText: { flex: 1, fontSize: 13, lineHeight: 19 },
    plainText: { fontSize: 13, lineHeight: 20 },
});