import { Ionicons } from "@expo/vector-icons";
import React, { useRef, useState } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    StatusBar,
    Animated,
    Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";

const { width } = Dimensions.get("window");

const Section = ({ title, children, icon }) => {
    const [expanded, setExpanded] = useState(true);
    const rotateAnim = useRef(new Animated.Value(0)).current;

    const toggleExpand = () => {
        setExpanded(!expanded);
        Animated.timing(rotateAnim, {
            toValue: expanded ? 1 : 0,
            duration: 300,
            useNativeDriver: true,
        }).start();
    };

    const rotate = rotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ["0deg", "180deg"],
    });

    return (
        <View style={styles.card}>
            <TouchableOpacity
                onPress={toggleExpand}
                style={styles.sectionHeader}
                activeOpacity={0.7}
            >
                <View style={styles.sectionHeaderLeft}>
                    {icon && <Text style={styles.sectionIcon}>{icon}</Text>}
                    <Text style={styles.sectionTitle}>{title}</Text>
                </View>
                <Animated.View style={{ transform: [{ rotate }] }}>
                    <Ionicons name="chevron-down" size={22} color="#64748B" />
                </Animated.View>
            </TouchableOpacity>

            {expanded && (
                <Animated.View style={styles.sectionContent}>
                    {children}
                </Animated.View>
            )}
        </View>
    );
};

const Bullet = ({ text, icon = "•" }) => (
    <View style={styles.bulletRow}>
        <View style={styles.bulletIcon}>
            <Text style={styles.bulletDot}>{icon}</Text>
        </View>
        <Text style={styles.bulletText}>{text}</Text>
    </View>
);

export default function PrivacyPolicyScreen() {
    const navigation = useNavigation();
    const scrollY = useRef(new Animated.Value(0)).current;
    const [_showBackToTop, setShowBackToTop] = useState(false);

    const handleScroll = (event) => {
        const offsetY = event.nativeEvent.contentOffset.y;
        setShowBackToTop(offsetY > 500);
    };

    const scrollToTop = () => {
        scrollViewRef.current?.scrollTo({ y: 0, animated: true });
    };

    const scrollViewRef = useRef(null);

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

            {/* Animated Header */}
            <Animated.View style={[
                styles.header,
                {
                    opacity: scrollY.interpolate({
                        inputRange: [0, 100],
                        outputRange: [1, 0.95],
                        extrapolate: 'clamp',
                    }),
                    transform: [{
                        scale: scrollY.interpolate({
                            inputRange: [0, 100],
                            outputRange: [1, 0.98],
                            extrapolate: 'clamp',
                        })
                    }]
                }
            ]}>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={styles.backButton}
                    activeOpacity={0.7}
                >
                    <Ionicons name="chevron-back" size={24} color="#1E293B" />
                    <Text style={styles.title}>Privacy Policy</Text>
                </TouchableOpacity>


                <View style={styles.headerBadge}>
                    <Text style={styles.headerBadgeText}>Updated June 2026</Text>
                </View>
            </Animated.View>

            <ScrollView
                ref={scrollViewRef}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
                onScroll={handleScroll}
                scrollEventThrottle={16}
            >
                {/* Hero Section */}
                <View style={styles.heroSection}>
                    <View style={styles.heroIconContainer}>
                        <Ionicons name="shield-checkmark" size={40} color="#eab308" />
                    </View>
                    <Text style={styles.heroTitle}>Your Privacy Matters</Text>
                    <Text style={styles.heroDescription}>
                        We are committed to protecting your personal information and
                        ensuring transparency in how we handle your data.
                    </Text>
                </View>

                <Section title="Introduction" icon="📋">
                    <Text style={styles.paragraph}>
                        Vayuratha Private Limited ("Vayuratha", "we", "our", or "us")
                        respects your privacy and is committed to protecting your personal
                        information.
                    </Text>
                    <View style={styles.highlightBox}>
                        <Ionicons name="information-circle" size={20} color="#eab308" />
                        <Text style={styles.highlightText}>
                            By accessing our website or using our services, you agree to the
                            terms of this Privacy Policy.
                        </Text>
                    </View>
                </Section>

                <Section title="Information We Collect" icon="📊">
                    <View style={styles.categoryBadge}>
                        <Text style={styles.categoryBadgeText}>Personal Information</Text>
                    </View>
                    <View style={styles.bulletGrid}>
                        <Bullet text="Full Name" icon="👤" />
                        <Bullet text="Email Address" icon="✉️" />
                        <Bullet text="Mobile Number" icon="📱" />
                        <Bullet text="Date of Birth" icon="🎂" />
                        <Bullet text="Gender" icon="⚧️" />
                        <Bullet text="Address" icon="📍" />
                        <Bullet text="Government ID" icon="🆔" />
                        <Bullet text="Educational Qualifications" icon="🎓" />
                        <Bullet text="Training Records" icon="📚" />
                        <Bullet text="Payment Information" icon="💳" />
                        <Bullet text="Photos & Videos" icon="📸" />
                    </View>

                    <View style={styles.categoryBadge}>
                        <Text style={styles.categoryBadgeText}>Technical Information</Text>
                    </View>
                    <View style={styles.bulletGrid}>
                        <Bullet text="IP Address" icon="🌐" />
                        <Bullet text="Browser Information" icon="🌍" />
                        <Bullet text="Device Information" icon="📱" />
                        <Bullet text="Operating System" icon="⚙️" />
                        <Bullet text="Website Usage Data" icon="📈" />
                        <Bullet text="Cookies & Analytics" icon="🍪" />
                    </View>

                    <View style={styles.categoryBadge}>
                        <Text style={styles.categoryBadgeText}>Course & Service Information</Text>
                    </View>
                    <View style={styles.bulletGrid}>
                        <Bullet text="Course Enrollment Details" icon="📝" />
                        <Bullet text="Training Attendance Records" icon="📋" />
                        <Bullet text="Examination Results" icon="📊" />
                        <Bullet text="Certification Status" icon="🏆" />
                        <Bullet text="Service Requests" icon="🛠️" />
                        <Bullet text="Customer Support Communications" icon="💬" />
                    </View>
                </Section>

                <Section title="How We Use Your Information" icon="🔧">
                    <View style={styles.bulletGrid}>
                        <Bullet text="Processing registrations and enrollments" icon="📝" />
                        <Bullet text="Delivering training programs and courses" icon="📚" />
                        <Bullet text="Verifying candidate eligibility" icon="✅" />
                        <Bullet text="Issuing certificates" icon="📜" />
                        <Bullet text="Providing customer support" icon="🤝" />
                        <Bullet text="Processing payments" icon="💳" />
                        <Bullet text="Delivering products and services" icon="📦" />
                        <Bullet text="Sending notifications and schedules" icon="🔔" />
                        <Bullet text="Improving website performance" icon="🚀" />
                        <Bullet text="Marketing communications" icon="📢" />
                        <Bullet text="DGCA compliance" icon="⚖️" />
                        <Bullet text="Fraud prevention and security" icon="🛡️" />
                    </View>
                </Section>

                <Section title="Sharing of Information" icon="🤝">
                    <View style={styles.highlightBox}>
                        <Ionicons name="shield-outline" size={20} color="#eab308" />
                        <Text style={styles.highlightText}>
                            Vayuratha does not sell, rent, or trade your personal information.
                            Information may only be shared where necessary.
                        </Text>
                    </View>
                    <View style={styles.bulletGrid}>
                        <Bullet text="Government Authorities" icon="🏛️" />
                        <Bullet text="DGCA & Regulatory Bodies" icon="✈️" />
                        <Bullet text="Payment Gateway Providers" icon="💳" />
                        <Bullet text="Courier Partners" icon="📦" />
                        <Bullet text="Technology Service Providers" icon="💻" />
                        <Bullet text="Certification Partners" icon="📜" />
                        <Bullet text="Professional Advisors" icon="⚖️" />
                        <Bullet text="Law Enforcement Agencies" icon="👮" />
                    </View>
                </Section>

                <Section title="Cookies & Tracking Technologies" icon="🍪">
                    <View style={styles.bulletGrid}>
                        <Bullet text="Improve website functionality" icon="⚡" />
                        <Bullet text="Remember preferences" icon="🔖" />
                        <Bullet text="Analyze website traffic" icon="📊" />
                        <Bullet text="Improve user experience" icon="✨" />
                        <Bullet text="Marketing & Advertising" icon="📢" />
                    </View>
                </Section>

                <Section title="Payment Information" icon="💳">
                    <View style={styles.securityCard}>
                        <Ionicons name="lock-closed" size={24} color="#10B981" />
                        <Text style={styles.securityText}>
                            Payments are processed through authorized payment gateways.
                            Vayuratha does not store complete credit card, debit card, UPI PIN,
                            or banking credentials.
                        </Text>
                    </View>
                </Section>

                <Section title="Data Security" icon="🔒">
                    <View style={styles.securityGrid}>
                        <View style={styles.securityItem}>
                            <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                            <Text style={styles.securityItemText}>Unauthorized Access Protection</Text>
                        </View>
                        <View style={styles.securityItem}>
                            <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                            <Text style={styles.securityItemText}>Loss Prevention</Text>
                        </View>
                        <View style={styles.securityItem}>
                            <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                            <Text style={styles.securityItemText}>Misuse Prevention</Text>
                        </View>
                        <View style={styles.securityItem}>
                            <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                            <Text style={styles.securityItemText}>Alteration Protection</Text>
                        </View>
                        <View style={styles.securityItem}>
                            <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                            <Text style={styles.securityItemText}>Disclosure Prevention</Text>
                        </View>
                        <View style={styles.securityItem}>
                            <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                            <Text style={styles.securityItemText}>Data Destruction Protection</Text>
                        </View>
                    </View>
                </Section>

                <Section title="Training Media Consent" icon="🎥">
                    <Text style={styles.paragraph}>
                        Participants may be photographed or recorded during training,
                        workshops, seminars, certification events, and demonstrations.
                    </Text>
                    <View style={styles.bulletGrid}>
                        <Bullet text="Marketing" icon="📢" />
                        <Bullet text="Social Media" icon="📱" />
                        <Bullet text="Website" icon="🌐" />
                        <Bullet text="Training Materials" icon="📚" />
                        <Bullet text="Public Relations" icon="📰" />
                    </View>
                </Section>

                <Section title="Retention of Information" icon="📁">
                    <View style={styles.bulletGrid}>
                        <Bullet text="Provide services" icon="🛠️" />
                        <Bullet text="Maintain training records" icon="📋" />
                        <Bullet text="DGCA Compliance" icon="⚖️" />
                        <Bullet text="Legal Requirements" icon="📜" />
                        <Bullet text="Resolve disputes" icon="⚖️" />
                    </View>
                </Section>

                <Section title="Third-Party Links" icon="🔗">
                    <View style={styles.highlightBox}>
                        <Ionicons name="link" size={20} color="#eab308" />
                        <Text style={styles.highlightText}>
                            Our website may contain links to external websites. We are not
                            responsible for their privacy practices or content.
                        </Text>
                    </View>
                </Section>

                <Section title="Children's Privacy" icon="🧒">
                    <Text style={styles.paragraph}>
                        Our services are intended for individuals meeting course
                        eligibility requirements. Parents or guardians are responsible for
                        supervising minors.
                    </Text>
                </Section>

                <Section title="User Rights" icon="👤">
                    <View style={styles.bulletGrid}>
                        <Bullet text="Access personal information" icon="🔍" />
                        <Bullet text="Correct inaccurate information" icon="✏️" />
                        <Bullet text="Request deletion where legally permitted" icon="🗑️" />
                        <Bullet text="Withdraw marketing communications" icon="📧" />
                    </View>
                </Section>

                <Section title="Compliance with Laws" icon="⚖️">
                    <View style={styles.bulletGrid}>
                        <Bullet text="Comply with laws" icon="📜" />
                        <Bullet text="Respond to legal requests" icon="📩" />
                        <Bullet text="Protect company assets" icon="🏢" />
                        <Bullet text="Protect user safety" icon="🛡️" />
                    </View>
                </Section>

                <Section title="Changes to this Policy" icon="🔄">
                    <Text style={styles.paragraph}>
                        Vayuratha Private Limited reserves the right to modify or update
                        this Privacy Policy at any time. Changes become effective
                        immediately after publication.
                    </Text>
                </Section>

                {/* Contact Section - Enhanced */}
                <View style={styles.contactCard}>
                    <Text style={styles.contactTitle}>📞 Get in Touch</Text>
                    <Text style={styles.contactSubtitle}>
                        Have questions about our privacy policy? We're here to help!
                    </Text>

                    <View style={styles.contactItem}>
                        <View style={styles.contactIconContainer}>
                            <Ionicons name="business" size={22} color="#eab308" />
                        </View>
                        <View>
                            <Text style={styles.contactLabel}>Company</Text>
                            <Text style={styles.contactValue}>Vayuratha Private Limited</Text>
                        </View>
                    </View>

                    <View style={styles.contactItem}>
                        <View style={styles.contactIconContainer}>
                            <Ionicons name="mail" size={22} color="#eab308" />
                        </View>
                        <View>
                            <Text style={styles.contactLabel}>Email</Text>
                            <Text style={styles.contactValue}>vayurathaexpotainment@gmail.com</Text>
                        </View>
                    </View>

                    <View style={styles.contactItem}>
                        <View style={styles.contactIconContainer}>
                            <Ionicons name="globe" size={22} color="#eab308" />
                        </View>
                        <View>
                            <Text style={styles.contactLabel}>Website</Text>
                            <Text style={styles.contactValue}>www.vayuratha.com</Text>
                        </View>
                    </View>

                    <View style={styles.agreementBox}>
                        <Ionicons name="checkmark-circle" size={24} color="#10B981" />
                        <Text style={styles.agreementText}>
                            By accessing our website, enrolling in courses, purchasing
                            products, or using our services, you acknowledge that you have
                            read, understood, and agreed to this Privacy Policy.
                        </Text>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const PRIMARY = "#eab308";
const SECONDARY = "#10B981";

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },

    header: {
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: "#FFFFFF",
        borderBottomWidth: 1,
        borderBottomColor: "#E2E8F0",
    },

    backButton: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 12,
        gap: 20
    },

    backText: {
        fontSize: 16,
        color: "#1E293B",
        marginLeft: 4,
        fontWeight: "500",
    },

    title: {
        fontSize: 22,
        fontWeight: "700",
        color: "#0F172A",
        marginBottom: 4,
    },

    headerBadge: {
        backgroundColor: "#EFF6FF",
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 20,
        alignSelf: "flex-start",
    },

    headerBadgeText: {
        fontSize: 12,
        color: "#eab308",
        fontWeight: "600",
    },

    content: {
        padding: 20,
        paddingBottom: 40,
    },

    heroSection: {
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 24,
        marginBottom: 20,
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },

    heroIconContainer: {
        backgroundColor: "#EFF6FF",
        borderRadius: 50,
        padding: 16,
        marginBottom: 16,
    },

    heroTitle: {
        fontSize: 22,
        fontWeight: "700",
        color: "#0F172A",
        marginBottom: 8,
    },

    heroDescription: {
        fontSize: 15,
        color: "#64748B",
        textAlign: "center",
        lineHeight: 22,
    },

    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        marginBottom: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 1,
        overflow: "hidden",
    },

    sectionHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 18,
        backgroundColor: "#FAFBFC",
    },

    sectionHeaderLeft: {
        flexDirection: "row",
        alignItems: "center",
    },

    sectionIcon: {
        fontSize: 20,
        marginRight: 10,
    },

    sectionTitle: {
        fontSize: 17,
        fontWeight: "600",
        color: "#0F172A",
    },

    sectionContent: {
        paddingHorizontal: 18,
        paddingBottom: 18,
        paddingTop: 4,
    },

    paragraph: {
        fontSize: 15,
        color: "#475569",
        lineHeight: 24,
        marginBottom: 12,
    },

    highlightBox: {
        flexDirection: "row",
        backgroundColor: "#F0F9FF",
        padding: 14,
        borderRadius: 12,
        marginVertical: 10,
        alignItems: "center",
    },

    highlightText: {
        flex: 1,
        marginLeft: 10,
        fontSize: 14,
        color: "#1E293B",
        lineHeight: 20,
    },

    bulletGrid: {
        marginTop: 4,
    },

    bulletRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 6,
        paddingVertical: 4,
    },

    bulletIcon: {
        width: 28,
        alignItems: "center",
        marginRight: 10,
    },

    bulletDot: {
        fontSize: 14,
        lineHeight: 20,
    },

    bulletText: {
        flex: 1,
        fontSize: 14,
        lineHeight: 20,
        color: "#475569",
    },

    categoryBadge: {
        backgroundColor: "#F1F5F9",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        alignSelf: "flex-start",
        marginTop: 12,
        marginBottom: 8,
    },

    categoryBadgeText: {
        fontSize: 13,
        fontWeight: "600",
        color: "#475569",
    },

    securityCard: {
        flexDirection: "row",
        backgroundColor: "#F0FDF4",
        padding: 16,
        borderRadius: 12,
        alignItems: "center",
    },

    securityText: {
        flex: 1,
        marginLeft: 12,
        fontSize: 14,
        color: "#1E293B",
        lineHeight: 20,
    },

    securityGrid: {
        flexDirection: "column",
        flexWrap: "nowrap",
        marginTop: 4,
    },

    securityItem: {
        flexDirection: "row",
        alignItems: "center",
        width: "50%",
        paddingVertical: 6,
    },

    securityItemText: {
        fontSize: 14,
        color: "#475569",
        marginLeft: 8,
    },

    contactCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 20,
        marginTop: 8,
        marginBottom: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 1,
    },

    contactTitle: {
        fontSize: 22,
        fontWeight: "700",
        color: "#0F172A",
        marginBottom: 4,
    },

    contactSubtitle: {
        fontSize: 15,
        color: "#64748B",
        marginBottom: 20,
    },

    contactItem: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 16,
    },

    contactIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "#EFF6FF",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 14,
    },

    contactLabel: {
        fontSize: 12,
        color: "#94A3B8",
        fontWeight: "500",
        textTransform: "uppercase",
    },

    contactValue: {
        fontSize: 16,
        color: "#0F172A",
        fontWeight: "500",
    },

    agreementBox: {
        flexDirection: "row",
        backgroundColor: "#F0FDF4",
        padding: 16,
        borderRadius: 12,
        marginTop: 10,
        alignItems: "flex-start",
    },

    agreementText: {
        flex: 1,
        marginLeft: 12,
        fontSize: 14,
        color: "#1E293B",
        lineHeight: 20,
    },

  
});