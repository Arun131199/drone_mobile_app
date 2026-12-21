import React, { useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, View, StatusBar, Animated, Dimensions } from "react-native";
import { TrackedTouchableOpacity as TouchableOpacity } from "../../components/TrackedTouchable";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

const Section = ({ title, children, icon, isHighlighted = false }) => {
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
        <View style={[styles.card, isHighlighted && styles.cardHighlighted]}>
            <TouchableOpacity
                onPress={toggleExpand}
                style={styles.sectionHeader}
                activeOpacity={0.7}
            >
                <View style={styles.sectionHeaderLeft}>
                    {icon && <Text style={styles.sectionIcon}>{icon}</Text>}
                    <Text style={[styles.sectionTitle, isHighlighted && styles.sectionTitleHighlighted]}>
                        {title}
                    </Text>
                </View>
                <Animated.View style={{ transform: [{ rotate }] }}>
                    <Ionicons name="chevron-down" size={22} color="#94A3B8" />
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

const Bullet = ({ text, icon = "•", isImportant = false }) => (
    <View style={[styles.bulletRow, isImportant && styles.bulletRowImportant]}>
        <View style={[styles.bulletIcon, isImportant && styles.bulletIconImportant]}>
            <Text style={[styles.bulletDot, isImportant && styles.bulletDotImportant]}>
                {icon}
            </Text>
        </View>
        <Text style={[styles.bulletText, isImportant && styles.bulletTextImportant]}>
            {text}
        </Text>
        {isImportant && (
            <View style={styles.importantBadge}>
                <Text style={styles.importantBadgeText}>Important</Text>
            </View>
        )}
    </View>
);

const WarningBox = ({ children }) => (
    <View style={styles.warningBox}>
        <Ionicons name="warning" size={20} color="#F59E0B" />
        <Text style={styles.warningText}>{children}</Text>
    </View>
);

export default function TermsAndConditionScreen() {
    const navigation = useNavigation();
    const scrollY = useRef(new Animated.Value(0)).current;
    const [_showBackToTop, setShowBackToTop] = useState(false);
    const [accepted, setAccepted] = useState(false);
    const scrollViewRef = useRef(null);

    const handleScroll = (event) => {
        const offsetY = event.nativeEvent.contentOffset.y;
        setShowBackToTop(offsetY > 500);
    };

    const scrollToTop = () => {
        scrollViewRef.current?.scrollTo({ y: 0, animated: true });
    };

    const handleAccept = () => {
        setAccepted(!accepted);
    };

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
                    <Text style={styles.title}>Terms & Conditions</Text>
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
                        <Ionicons name="document-text" size={40} color="#eab308" />
                    </View>
                    <Text style={styles.heroTitle}>Our Terms & Conditions</Text>
                    <Text style={styles.heroDescription}>
                        Please read these terms carefully before enrolling in any course
                        or purchasing any product from Vayuratha Private Limited.
                    </Text>
                </View>

                <View style={styles.quickLinks}>
                    <TouchableOpacity style={styles.quickLink}>
                        <Ionicons name="book-outline" size={20} color="#eab308" />
                        <Text style={styles.quickLinkText}>Scope</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.quickLink}>
                        <Ionicons name="school-outline" size={20} color="#eab308" />
                        <Text style={styles.quickLinkText}>Enrollment</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.quickLink}>
                        <Ionicons name="cash-outline" size={20} color="#EF4444" />
                        <Text style={[styles.quickLinkText, { color: "#EF4444" }]}>No Refund</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.quickLink}>
                        <Ionicons name="calendar-outline" size={20} color="#eab308" />
                        <Text style={styles.quickLinkText}>Validity</Text>
                    </TouchableOpacity>
                </View>

                <Section title="Scope" icon="📋">
                    <Text style={styles.paragraph}>
                        These Terms & Conditions apply to all courses, training programs,
                        online courses, workshops, certifications, drone-related services,
                        products, equipment, software, and any other offerings provided by
                        Vayuratha Private Limited through its websites, platforms, offices,
                        training centers, or authorized representatives.
                    </Text>
                    <View style={styles.highlightBox}>
                        <Ionicons name="information-circle" size={20} color="#eab308" />
                        <Text style={styles.highlightText}>
                            By using our services, you agree to be bound by these terms.
                        </Text>
                    </View>
                </Section>

                <Section title="Course Enrollment" icon="📝">
                    <Text style={styles.paragraph}>
                        Enrollment is confirmed only after successful payment of the
                        applicable course fee and submission of all required documents.
                    </Text>

                    <View style={styles.enrollmentSteps}>
                        <View style={styles.step}>
                            <View style={styles.stepNumber}>
                                <Text style={styles.stepNumberText}>1</Text>
                            </View>
                            <Text style={styles.stepText}>Complete Payment</Text>
                        </View>
                        <View style={styles.step}>
                            <View style={styles.stepNumber}>
                                <Text style={styles.stepNumberText}>2</Text>
                            </View>
                            <Text style={styles.stepText}>Submit Documents</Text>
                        </View>
                        <View style={styles.step}>
                            <Text style={styles.stepNumberText}>3</Text>
                            <Text style={styles.stepText}>Confirmation Email</Text>
                        </View>
                    </View>

                    <WarningBox>
                        Vayuratha reserves the right to modify course schedules, training
                        dates, instructors, venues, curriculum, or delivery methods for
                        operational, regulatory, or safety reasons.
                    </WarningBox>
                </Section>

                <Section title="Training Programs Covered" icon="🎯">
                    <View style={styles.programGrid}>
                        <Bullet text="DGCA Remote Pilot Certificate (RPC) Training" icon="✈️" />
                        <Bullet text="Application-Oriented Drone Training Programs" icon="🎯" />
                        <Bullet text="Agricultural Drone Spraying Courses" icon="🌾" />
                        <Bullet text="Survey & Mapping Courses" icon="🗺️" />
                        <Bullet text="Aerial Cinematography Courses" icon="🎬" />
                        <Bullet text="Drone Technician Courses" icon="🔧" />
                        <Bullet text="Online Drone Courses" icon="💻" />
                        <Bullet text="Workshops & Certification Programs" icon="🏆" />
                        <Bullet text="Future training programs introduced by Vayuratha" icon="🚀" />
                    </View>
                </Section>

                <Section title="No Refund Policy" icon="❌" isHighlighted={true}>
                    <View style={styles.noRefundBanner}>
                        <Ionicons name="alert-circle" size={32} color="#EF4444" />
                        <Text style={styles.noRefundTitle}>Strictly Non-Refundable</Text>
                    </View>

                    <Text style={styles.paragraph}>
                        All payments made towards any training program, workshop,
                        certification program, RPC training, application-oriented training,
                        or online course are strictly non-refundable.
                    </Text>

                    <Text style={styles.subTitle}>
                        Refunds will not be provided for:
                    </Text>

                    <View style={styles.bulletGrid}>
                        <Bullet text="Change of personal plans" icon="📅" />
                        <Bullet text="Non-attendance" icon="❌" />
                        <Bullet text="Medical reasons" icon="🏥" />
                        <Bullet text="Employment commitments" icon="💼" />
                        <Bullet text="Relocation" icon="🚚" />
                        <Bullet text="Change of interest" icon="🔄" />
                        <Bullet text="Failure to complete the course" icon="⛔" />
                    </View>
                </Section>

                <Section title="Course Validity & Rescheduling" icon="⏰">
                    <View style={styles.validityCard}>
                        <View style={styles.validityItem}>
                            <Ionicons name="calendar" size={24} color="#eab308" />
                            <View>
                                <Text style={styles.validityLabel}>Validity Period</Text>
                                <Text style={styles.validityValue}>365 Days (1 Year)</Text>
                            </View>
                        </View>
                        <View style={styles.validityItem}>
                            <Ionicons name="people" size={24} color="#10B981" />
                            <View>
                                <Text style={styles.validityLabel}>Subject to</Text>
                                <Text style={styles.validityValue}>Seat Availability</Text>
                            </View>
                        </View>
                    </View>

                    <Text style={styles.paragraph}>
                        Candidates may attend their enrolled course within 365 days (1
                        year) from the payment date, subject to seat availability and batch
                        schedules.
                    </Text>

                    <WarningBox>
                        Batch rescheduling requests are subject to approval by Vayuratha.
                        After the validity period expires, enrollment will lapse and the
                        paid fee will be forfeited.
                    </WarningBox>
                </Section>

                <Section title="Products" icon="🛒">
                    <Text style={styles.paragraph}>
                        Products including drones, accessories, components, software, kits,
                        and equipment are governed by their respective warranty terms and
                        purchase policies. Refunds or replacements will only be processed
                        where specifically applicable.
                    </Text>
                </Section>

                <Section title="Services" icon="🛠️">
                    <Text style={styles.paragraph}>
                        Drone services including surveying, mapping, spraying,
                        cinematography, inspections, consulting, maintenance, software
                        services, and training support may be governed by separate
                        quotations, agreements, work orders, or contracts.
                    </Text>
                </Section>

                <Section title="Cancellation by Vayuratha" icon="🔄">
                    <Text style={styles.paragraph}>
                        Vayuratha reserves the right to postpone, reschedule, modify, or
                        cancel any course, service, or event due to regulatory
                        requirements, weather conditions, operational constraints, safety
                        concerns, force majeure events, or circumstances beyond its
                        control.
                    </Text>

                    <View style={styles.highlightBox}>
                        <Ionicons name="refresh" size={20} color="#eab308" />
                        <Text style={styles.highlightText}>
                            In such situations, candidates may be offered an alternative batch,
                            service date, credit note, or rescheduling option at the company's
                            discretion.
                        </Text>
                    </View>
                </Section>

                <Section title="Acceptance" icon="✅">
                    <View style={styles.acceptanceBox}>
                        <Ionicons name="checkmark-circle" size={32} color="#10B981" />
                        <Text style={styles.acceptanceText}>
                            By making payment, enrolling in a course, purchasing a product, or
                            availing any service from Vayuratha Private Limited, you acknowledge
                            that you have read, understood, and agreed to these Terms &
                            Conditions.
                        </Text>
                    </View>

                    <TouchableOpacity
                        style={[styles.acceptButton, accepted && styles.acceptButtonActive]}
                        onPress={handleAccept}
                        activeOpacity={0.8}
                    >
                        <Ionicons
                            name={accepted ? "checkmark-circle" : "square-outline"}
                            size={24}
                            color={accepted ? "#FFFFFF" : "#eab308"}
                        />
                        <Text style={[styles.acceptButtonText, accepted && styles.acceptButtonTextActive]}>
                            {accepted ? "Accepted" : "I Accept the Terms & Conditions"}
                        </Text>
                    </TouchableOpacity>
                </Section>

                {/* Contact Section */}
                <View style={styles.contactCard}>
                    <Text style={styles.contactTitle}>📬 Contact Us</Text>
                    <Text style={styles.contactSubtitle}>
                        Have questions about our terms? Reach out to us.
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
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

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
    stepNumberText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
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

    quickLinks: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
        marginBottom: 20,
    },

    quickLink: {
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 12,
        flexDirection: "row",
        alignItems: "center",
        width: "48%",
        marginBottom: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 4,
        elevation: 1,
    },

    quickLinkText: {
        marginLeft: 8,
        fontSize: 14,
        fontWeight: "500",
        color: "#1E293B",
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

    cardHighlighted: {
        borderWidth: 2,
        borderColor: "#FEE2E2",
        backgroundColor: "#FEF2F2",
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

    sectionTitleHighlighted: {
        color: "#EF4444",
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

    warningBox: {
        flexDirection: "row",
        backgroundColor: "#FFFBEB",
        padding: 14,
        borderRadius: 12,
        marginVertical: 10,
        alignItems: "flex-start",
        borderLeftWidth: 4,
        borderLeftColor: "#F59E0B",
    },

    warningText: {
        flex: 1,
        marginLeft: 10,
        fontSize: 14,
        color: "#92400E",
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

    bulletRowImportant: {
        backgroundColor: "#FEF2F2",
        paddingHorizontal: 10,
        borderRadius: 8,
    },

    bulletIcon: {
        width: 28,
        alignItems: "center",
        marginRight: 10,
    },

    bulletIconImportant: {
        // Keep same
    },

    bulletDot: {
        fontSize: 14,
        lineHeight: 20,
    },

    bulletDotImportant: {
        color: "#EF4444",
    },

    bulletText: {
        flex: 1,
        fontSize: 14,
        lineHeight: 20,
        color: "#475569",
    },

    bulletTextImportant: {
        color: "#991B1B",
        fontWeight: "500",
    },

    importantBadge: {
        backgroundColor: "#EF4444",
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 12,
        marginLeft: 8,
    },

    importantBadgeText: {
        fontSize: 10,
        color: "#FFFFFF",
        fontWeight: "700",
        textTransform: "uppercase",
    },

    subTitle: {
        fontSize: 16,
        fontWeight: "600",
        marginTop: 12,
        marginBottom: 10,
        color: "#0F172A",
    },

    noRefundBanner: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FEF2F2",
        padding: 16,
        borderRadius: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: "#FCA5A5",
    },

    noRefundTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#EF4444",
        marginLeft: 12,
    },

    enrollmentSteps: {
        flexDirection: "row",
        justifyContent: "space-around",
        marginVertical: 16,
        paddingHorizontal: 10,
    },

    step: {
        alignItems: "center",
    },

    stepNumber: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: "#eab308",
        justifyContent: "center",
        alignItems: "center",
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
        textAlign: "center",
        lineHeight: 36,
        marginBottom: 6,
    },

    stepText: {
        fontSize: 12,
        color: "#475569",
        textAlign: "center",
    },

    programGrid: {
        marginTop: 4,
    },

    validityCard: {
        flexDirection: "column",
        justifyContent: "space-around",
        backgroundColor: "#F8FAFC",
        padding: 16,
        borderRadius: 12,
        marginVertical: 12,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        gap: 20
    },

    validityItem: {
        flexDirection: "row",
        alignItems: "center",
    },

    validityLabel: {
        fontSize: 12,
        color: "#94A3B8",
        marginLeft: 8,
    },

    validityValue: {
        fontSize: 15,
        fontWeight: "600",
        color: "#0F172A",
        marginLeft: 8,
    },

    acceptanceBox: {
        flexDirection: "row",
        backgroundColor: "#F0FDF4",
        padding: 16,
        borderRadius: 12,
        marginVertical: 10,
        alignItems: "flex-start",
        borderWidth: 1,
        borderColor: "#86EFAC",
    },

    acceptanceText: {
        flex: 1,
        marginLeft: 12,
        fontSize: 14,
        color: "#065F46",
        lineHeight: 20,
    },

    acceptButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#FFFFFF",
        paddingVertical: 14,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: "#eab308",
        marginTop: 12,
    },

    acceptButtonActive: {
        backgroundColor: "#eab308",
        borderColor: "#eab308",
    },

    acceptButtonText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#eab308",
        marginLeft: 10,
    },

    acceptButtonTextActive: {
        color: "#FFFFFF",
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

    backToTop: {
        position: "absolute",
        bottom: 20,
        right: 20,
        backgroundColor: "#eab308",
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 30,
        shadowColor: "#eab308",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },

    backToTopText: {
        color: "#FFFFFF",
        fontWeight: "600",
        marginLeft: 6,
        fontSize: 14,
    },
});