import React from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Dimensions,
    Linking,
    Alert,
    Share,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from "../../contexts/ThemeContext";
import { Analytics } from "../../service/analytics";

const { width } = Dimensions.get('window');
const APP_SHARE_URL = "https://play.google.com/store/apps/details?id=com.arun1311.vayurathaecom&pcampaignid=web_share";

export default function AboutScreen({ navigation }) {
    const teamMembers = [
        { id: 1, name: "Mohan Rishikesh", role: "CEO & Founder", icon: "person" },
        { id: 2, name: "Mathi Sharma", role: "CTO", icon: "person" },
    ];
    const { colors } = useTheme();
    const handleShare = async () => {
        try {
            Analytics.logButton("share_about_app");

            const result = await Share.share({
                title: "Vayuratha - Drone Technology Platform",
                message: `Check out Vayuratha, a drone technology platform for courses and services.\n\n${APP_SHARE_URL}`,
            });

            if (result.action === Share.sharedAction) {
                Analytics.logEvent("about_app_share_success");
            }
        } catch (error) {
            console.error("Failed to share the app:", error);
            Analytics.logEvent("about_app_share_failed");
            Alert.alert("Unable to share", "Please try again.");
        }
    };

    const handleContactPress = (type, value) => {
        Analytics.logButton("about_contact", {
            contact_type: type,
        });

        switch (type) {
            case "email":
                Alert.alert(
                    "Send Email",
                    `Send email to ${value}?`,
                    [
                        { text: "Cancel", style: "cancel" },
                        {
                            text: "Send",
                            onPress: () => Linking.openURL(`mailto:${value}`),
                        },
                    ]
                );
                break;

            case "phone":
                Alert.alert(
                    "Call Support",
                    `Call ${value}?`,
                    [
                        { text: "Cancel", style: "cancel" },
                        {
                            text: "Call",
                            onPress: () => Linking.openURL(`tel:${value}`),
                        },
                    ]
                );
                break;

            case "website":
                Linking.openURL(`https://${value}`);
                break;

            default:
                break;
        }
    };

    React.useEffect(() => {
        Analytics.logScreen("about_screen");
    }, []);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.gradientBackground}>
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    {/* Header */}
                    <View style={styles.header}>
                        <TouchableOpacity
                            style={[styles.backButton, { backgroundColor: colors.card }]}
                            onPress={() => navigation.goBack()}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="chevron-back" size={28} color={colors.text} />
                        </TouchableOpacity>
                        <Text style={[styles.headerTitle, { color: colors.text }]}>About</Text>
                        <TouchableOpacity
                            style={[styles.shareButton, { backgroundColor: colors.card }]}
                            onPress={handleShare}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="share-social-outline" size={24} color={colors.text} />
                        </TouchableOpacity>
                    </View>

                    {/* Hero Logo Section */}
                    <LinearGradient
                        colors={['#eab308', '#eab308']}
                        style={styles.heroCard}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <View style={styles.heroContent}>
                            <View style={styles.logoCircle}>
                                <Ionicons name="airplane" size={50} color="#eab308" />
                            </View>
                            <Text style={styles.appName}>Vayuratha</Text>
                            <Text style={styles.tagline}>Drone Technology Platform</Text>
                            <View style={styles.versionBadge}>
                                <Text style={styles.versionText}>Version 1.0.0</Text>
                            </View>
                            <View style={styles.heroStats}>
                                <View style={styles.heroStat}>
                                    <Text style={styles.heroStatNumber}>5K+</Text>
                                    <Text style={styles.heroStatLabel}>Users</Text>
                                </View>
                                <View style={styles.heroStatDivider} />
                                <View style={styles.heroStat}>
                                    <Text style={styles.heroStatNumber}>100+</Text>
                                    <Text style={styles.heroStatLabel}>Courses</Text>
                                </View>
                                <View style={styles.heroStatDivider} />
                                <View style={styles.heroStat}>
                                    <Text style={styles.heroStatNumber}>4.8★</Text>
                                    <Text style={styles.heroStatLabel}>Rating</Text>
                                </View>
                            </View>
                        </View>
                    </LinearGradient>

                    <View style={styles.card}>
                        <View style={[styles.cardGradient, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
                            <View style={styles.cardHeader}>
                                <View style={[styles.cardIcon, { backgroundColor: 'rgba(234,179,8,0.15)' }]}>
                                    <Ionicons name="information-circle" size={24} color="#eab308" />
                                </View>
                                <Text style={[styles.cardTitle, { color: colors.text }]}>About the App</Text>
                            </View>
                            <Text style={[styles.description, { color: colors.textSecondary }]}>
                                Vayuratha is an all-in-one drone platform where users can
                                purchase drone products, book drone services, and enroll in
                                professional drone training courses. Our goal is to make
                                drone technology accessible for agriculture, surveying,
                                mapping, photography, and industrial applications.
                            </Text>
                            <View style={[styles.missionBadge, { backgroundColor: 'rgba(234,179,8,0.1)' }]}>
                                <Ionicons name="rocket-outline" size={16} color="#eab308" />
                                <Text style={styles.missionText}>Innovating the future of drones</Text>
                            </View>
                        </View>
                    </View>

                    {/* Features - Enhanced Grid */}
                    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
                        <View style={styles.cardHeader}>
                            <View style={[styles.cardIcon, { backgroundColor: 'rgba(234,179,8,0.15)' }]}>
                                <Ionicons name="star" size={24} color="#eab308" />
                            </View>
                            <Text style={[styles.cardTitle, { color: colors.text }]}>Features</Text>
                        </View>

                        <View style={styles.featuresGrid}>
                            <View style={styles.featureItem}>
                                <View style={[styles.featureIcon, { backgroundColor: 'rgba(76,175,80,0.15)' }]}>
                                    <Ionicons name="cart-outline" size={24} color="#4CAF50" />
                                </View>
                                <Text style={[styles.featureText, { color: colors.text }]}>Buy Drones</Text>
                            </View>
                            <View style={styles.featureItem}>
                                <View style={[styles.featureIcon, { backgroundColor: 'rgba(255,152,0,0.15)' }]}>
                                    <Ionicons name="construct-outline" size={24} color="#FF9800" />
                                </View>
                                <Text style={[styles.featureText, { color: colors.text }]}>Book Services</Text>
                            </View>
                            <View style={styles.featureItem}>
                                <View style={[styles.featureIcon, { backgroundColor: 'rgba(33,150,243,0.15)' }]}>
                                    <Ionicons name="school-outline" size={24} color="#2196F3" />
                                </View>
                                <Text style={[styles.featureText, { color: colors.text }]}>Training Courses</Text>
                            </View>
                            <View style={styles.featureItem}>
                                <View style={[styles.featureIcon, { backgroundColor: 'rgba(156,39,176,0.15)' }]}>
                                    <Ionicons name="shield-checkmark-outline" size={24} color="#9C27B0" />
                                </View>
                                <Text style={[styles.featureText, { color: colors.text }]}>Secure Checkout</Text>
                            </View>
                            <View style={styles.featureItem}>
                                <View style={[styles.featureIcon, { backgroundColor: 'rgba(233,30,99,0.15)' }]}>
                                    <Ionicons name="person-circle-outline" size={24} color="#E91E63" />
                                </View>
                                <Text style={[styles.featureText, { color: colors.text }]}>Manage Profile</Text>
                            </View>
                            <View style={styles.featureItem}>
                                <View style={[styles.featureIcon, { backgroundColor: 'rgba(0,188,212,0.15)' }]}>
                                    <Ionicons name="chatbubbles-outline" size={24} color="#00BCD4" />
                                </View>
                                <Text style={[styles.featureText, { color: colors.text }]}>Live Support</Text>
                            </View>
                        </View>
                    </View>
                    {/* Company Information - Enhanced */}
                    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
                        <View style={styles.cardHeader}>
                            <View style={[styles.cardIcon, { backgroundColor: 'rgba(234,179,8,0.15)' }]}>
                                <Ionicons name="business" size={24} color="#eab308" />
                            </View>
                            <Text style={[styles.cardTitle, { color: colors.text }]}>Company Information</Text>
                        </View>

                        <TouchableOpacity
                            style={[styles.infoRow, { borderBottomColor: colors.border }]}
                            onPress={() => { }}
                            activeOpacity={0.7}
                        >
                            <View style={[styles.infoIcon, { backgroundColor: colors.background }]}>
                                <Ionicons name="business-outline" size={20} color="#eab308" />
                            </View>
                            <Text style={[styles.infoText, { color: colors.text }]}>Vayuratha Private Limited</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.infoRow, { borderBottomColor: colors.border }]}
                            onPress={() => Linking.openURL('https://maps.google.com')}
                            activeOpacity={0.7}
                        >
                            <View style={[styles.infoIcon, { backgroundColor: colors.background }]}>
                                <Ionicons name="location-outline" size={20} color="#eab308" />
                            </View>
                            <Text style={[styles.infoText, { color: colors.text }]}>Chennai, Tamil Nadu, India</Text>
                            <Ionicons name="open-outline" size={16} color="#eab308" />
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.infoRow, { borderBottomColor: colors.border }]}
                            onPress={() => handleContactPress('email', 'support@vayuratha.com')}
                            activeOpacity={0.7}
                        >
                            <View style={[styles.infoIcon, { backgroundColor: colors.background }]}>
                                <Ionicons name="mail-outline" size={20} color="#eab308" />
                            </View>
                            <Text style={[styles.infoText, { color: colors.text }]}>support@vayuratha.com</Text>
                            <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.infoRow, { borderBottomColor: colors.border }]}
                            onPress={() => handleContactPress('phone', '+917305339126')}
                            activeOpacity={0.7}
                        >
                            <View style={[styles.infoIcon, { backgroundColor: colors.background }]}>
                                <Ionicons name="call-outline" size={20} color="#eab308" />
                            </View>
                            <Text style={[styles.infoText, { color: colors.text }]}>+91 73053 39126</Text>
                            <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.infoRow}
                            onPress={() => handleContactPress('website', 'www.vayuratha.com')}
                            activeOpacity={0.7}
                        >
                            <View style={[styles.infoIcon, { backgroundColor: colors.background }]}>
                                <Ionicons name="globe-outline" size={20} color="#eab308" />
                            </View>
                            <Text style={[styles.infoText, { color: colors.text }]}>www.vayuratha.com</Text>
                            <Ionicons name="open-outline" size={16} color="#eab308" />
                        </TouchableOpacity>
                    </View>
                    {/* Social Links */}
                    <View style={styles.socialSection}>
                        <Text style={[styles.socialTitle, { color: colors.text }]}>Follow Us</Text>
                        <View style={styles.socialIcons}>
                            <TouchableOpacity
                                style={styles.socialIcon}
                                onPress={() => {
                                    Analytics.logButton("about_instagram_click");
                                    Linking.openURL("https://www.instagram.com/vayurathapvtltd/");
                                }}
                            >
                                <LinearGradient
                                    colors={['#E4405F', '#D81B60']}
                                    style={styles.socialGradient}
                                >
                                    <Ionicons name="logo-instagram" size={24} color="#fff" />
                                </LinearGradient>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.socialIcon}
                                onPress={() => Linking.openURL("https://www.linkedin.com/company/vayuratha-private-limited/")}
                            >
                                <LinearGradient
                                    colors={['#0A66C2', '#004182']}
                                    style={styles.socialGradient}
                                >
                                    <Ionicons name="logo-linkedin" size={24} color="#fff" />
                                </LinearGradient>
                            </TouchableOpacity>

                        </View>
                    </View>

                    {/* Footer */}
                    <View style={styles.footerContainer}>
                        <Text style={[styles.footer, { color: colors.text }]}>© 2026 Vayuratha Private Limited</Text>
                        <Text style={[styles.footerSub, { color: colors.textSecondary }]}>All rights reserved</Text>
                        <View style={styles.footerLinks}>
                            <TouchableOpacity
                                onPress={() => {
                                    Analytics.logButton("about_privacy_policy");
                                    navigation.navigate("PrivacyPolicy");
                                }}>
                                <Text style={styles.footerLink}>Privacy Policy</Text>
                            </TouchableOpacity>
                            <View style={[styles.footerDivider, { backgroundColor: colors.border }]} />
                            <TouchableOpacity onPress={() => navigation.navigate("TermsAndCondition")}>
                                <Text style={styles.footerLink}>Terms of Service</Text>
                            </TouchableOpacity>
                            <View style={[styles.footerDivider, { backgroundColor: colors.border }]} />
                            <TouchableOpacity onPress={() => navigation.navigate("RefundPolicy")}>
                                <Text style={styles.footerLink}>Refund Policy</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </ScrollView>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    gradientBackground: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 30,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
    },
    backButton: {
        width: 44,
        height: 44,
        borderRadius: 100,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 3,
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: '#1a1a1a',
        letterSpacing: -0.3,
    },
    shareButton: {
        width: 44,
        height: 44,
        borderRadius: 100,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 3,
    },
    heroCard: {
        borderRadius: 20,
        padding: 24,
        marginBottom: 20,
        shadowColor: '#eab308',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    heroContent: {
        alignItems: 'center',
    },
    logoCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    appName: {
        fontSize: 28,
        fontWeight: '700',
        color: '#fff',
        letterSpacing: -0.5,
    },
    tagline: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.9)',
        marginTop: 2,
    },
    versionBadge: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 14,
        paddingVertical: 4,
        borderRadius: 20,
        marginTop: 8,
    },
    versionText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
    heroStats: {
        flexDirection: 'row',
        marginTop: 16,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.2)',
        width: '100%',
        justifyContent: 'space-around',
    },
    heroStat: {
        alignItems: 'center',
    },
    heroStatNumber: {
        fontSize: 18,
        fontWeight: '700',
        color: '#fff',
    },
    heroStatLabel: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.8)',
        marginTop: 2,
    },
    heroStatDivider: {
        width: 1,
        height: 30,
        backgroundColor: 'rgba(255,255,255,0.2)',
    },
    card: {
        borderRadius: 16,
        marginBottom: 16,
        overflow: 'hidden',
        padding: 8
    },
    cardGradient: {
        padding: 18,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.04)',
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 14,
    },
    cardIcon: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#eab30815',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1a1a1a',
    },
    description: {
        fontSize: 15,
        lineHeight: 24,
        color: '#555',
        marginBottom: 12,
    },
    missionBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#eab30810',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 12,
        gap: 8,
    },
    missionText: {
        fontSize: 13,
        color: '#eab308',
        fontWeight: '600',
    },
    featuresGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        padding: 8
    },
    featureItem: {
        width: '30%',
        alignItems: 'center',
        marginBottom: 12,
    },
    featureIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#f5f5f5',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 4,
    },
    featureText: {
        fontSize: 11,
        color: '#1a1a1a',
        textAlign: 'center',
        fontWeight: '500',
    },
    teamItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    teamAvatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#eab30815',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    teamInfo: {
        flex: 1,
    },
    teamName: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1a1a1a',
    },
    teamRole: {
        fontSize: 13,
        color: '#666',
    },
    teamContact: {
        padding: 8,
        borderRadius: 20,
        backgroundColor: '#eab30810',
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        paddingVertical: 4,
    },
    infoIcon: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#eab30810',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    infoText: {
        flex: 1,
        fontSize: 14,
        color: '#1a1a1a',
    },
    socialSection: {
        marginBottom: 20,
        alignItems: 'center',
    },
    socialTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1a1a1a',
        marginBottom: 12,
    },
    socialIcons: {
        flexDirection: 'row',
        gap: 12,
    },
    socialIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 4,
    },
    socialGradient: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    footerContainer: {
        alignItems: 'center',
        paddingVertical: 10,
    },
    footer: {
        fontSize: 13,
        color: '#9CA3AF',
        fontWeight: '500',
    },
    footerSub: {
        fontSize: 11,
        color: '#bbb',
        marginTop: 2,
    },
    footerLinks: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 8,
        gap: 12,
    },
    footerLink: {
        fontSize: 12,
        color: '#eab308',
        fontWeight: '500',
    },
    footerDivider: {
        width: 1,
        height: 12,
        backgroundColor: '#ddd',
    },
});