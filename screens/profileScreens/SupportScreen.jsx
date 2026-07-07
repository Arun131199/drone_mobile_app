import React from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
    Linking,
    Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from "@react-navigation/native";

const { width } = Dimensions.get('window');

export default function SupportScreen() {

    const navigation = useNavigation()
    const supportItems = [
        {
            id: 1,
            title: "Call Support",
            subtitle: "+91 73053 39126",
            icon: "call-outline",
            color: "#4CAF50",
            action: "call",
            gradient: ['#4CAF50', '#45a049']
        },
        {
            id: 2,
            title: "WhatsApp",
            subtitle: "Chat with our support team",
            icon: "logo-whatsapp",
            color: "#25D366",
            action: "whatsapp",
            gradient: ['#25D366', '#128C7E']
        },
        {
            id: 3,
            title: "Email Support",
            subtitle: "support@vayuratha.com",
            icon: "mail-outline",
            color: "#EA4335",
            action: "email",
            gradient: ['#EA4335', '#C62828']
        },
        {
            id: 4,
            title: "Frequently Asked Questions",
            subtitle: "Find answers quickly",
            icon: "help-circle-outline",
            color: "#eab308",
            action: "faq",
            gradient: ['#eab308', '#764ba2']
        },
        {
            id: 5,
            title: "Report an Issue",
            subtitle: "Tell us about your problem",
            icon: "bug-outline",
            color: "#FF6B6B",
            action: "report",
            gradient: ['#FF6B6B', '#ee5a24']
        },
        {
            id: 6,
            title: "User Guide",
            subtitle: "Learn how to use the app",
            icon: "book-outline",
            color: "#FFA500",
            action: "guide",
            gradient: ['#FFA500', '#F57C00']
        },
    ];

    const handleSupportAction = (action) => {
        switch (action) {
            case 'call':
                Alert.alert(
                    'Call Support',
                    'Do you want to call +91 73053 39126?',
                    [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Call', onPress: () => Linking.openURL('tel:++917305339126') }
                    ]
                );
                break;
            case 'whatsapp':
                Alert.alert(
                    'WhatsApp Chat',
                    'Open WhatsApp to chat with our support team?',
                    [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Open', onPress: () => Linking.openURL('https://wa.me/917305339126') }
                    ]
                );
                break;
            case 'email':
                Alert.alert(
                    'Email Support',
                    'Send email to support@vayuratha.com?',
                    [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Send', onPress: () => Linking.openURL('mailto:support@vayuratha.com') }
                    ]
                );
                break;
            case 'faq':
                Alert.alert('FAQs', 'Redirecting to FAQ section...');
                break;
            case 'report':
                Alert.alert('Report Issue', 'Opening issue reporting form...');
                break;
            case 'guide':
                Alert.alert('User Guide', 'Opening user guide...');
                break;
            default:
                break;
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <LinearGradient
                colors={['#f8f9fa', '#e8edf5']}
                style={styles.gradientBackground}
            >
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >

                    <View style={styles.headerRow}>
                        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                            <Ionicons name="chevron-back" size={28} color="#1a1a1a" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>Support</Text>
                        <TouchableOpacity style={styles.notificationButton}>
                            <Ionicons name="notifications-outline" size={24} color="#1a1a1a" />
                            <View style={styles.notificationBadge} />
                        </TouchableOpacity>
                    </View>

                    {/* Hero Section */}
                    <LinearGradient
                        colors={['#eab308', '#764ba2']}
                        style={styles.heroCard}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <View style={styles.heroContent}>
                            <View style={styles.heroIconContainer}>
                                <Ionicons name="headset-outline" size={40} color="#fff" />
                            </View>
                            <Text style={styles.heroTitle}>We're Here to Help</Text>
                            <Text style={styles.heroSubtitle}>
                                Choose from the options below to get in touch with our support team
                            </Text>
                            <View style={styles.heroBadge}>
                                <Ionicons name="time-outline" size={16} color="#fff" />
                                <Text style={styles.heroBadgeText}>Available 9 AM - 6 PM</Text>
                            </View>
                        </View>
                    </LinearGradient>

                    {/* Quick Stats */}
                    <View style={styles.quickStats}>
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>24/7</Text>
                            <Text style={styles.statLabel}>Support</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>30min</Text>
                            <Text style={styles.statLabel}>Avg Response</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>98%</Text>
                            <Text style={styles.statLabel}>Satisfaction</Text>
                        </View>
                    </View>

                    {/* Support Cards with Gradient */}
                    <View style={styles.cardsContainer}>
                        {supportItems.map((item) => (
                            <TouchableOpacity
                                key={item.id}
                                style={styles.cardWrapper}
                                activeOpacity={0.85}
                                onPress={() => handleSupportAction(item.action)}
                            >
                                <LinearGradient
                                    colors={['#ffffff', '#f8f9fa']}
                                    style={styles.card}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 1 }}
                                >
                                    <View style={styles.cardContent}>
                                        <View style={styles.leftSection}>
                                            <View style={[styles.cardIcon, { backgroundColor: `${item.color}15` }]}>
                                                <Ionicons name={item.icon} size={24} color={item.color} />
                                            </View>
                                            <View style={{ flex: 1 }}>
                                                <Text style={styles.cardTitle}>{item.title}</Text>
                                                <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
                                            </View>
                                        </View>
                                        <View style={styles.arrowContainer}>
                                            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
                                        </View>
                                    </View>
                                    <View style={[styles.cardAccent, { backgroundColor: item.color }]} />
                                </LinearGradient>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Live Chat Card */}
                    <TouchableOpacity style={styles.liveChatCard} activeOpacity={0.8}>
                        <LinearGradient
                            colors={['green', 'green']}
                            style={styles.liveChatGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <View style={styles.liveChatContent}>
                                <View style={styles.liveChatIcon}>
                                    <Ionicons name="chatbubbles" size={28} color="#fff" />
                                </View>
                                <View style={styles.liveChatText}>
                                    <Text style={styles.liveChatTitle}>Live Chat</Text>
                                    <Text style={styles.liveChatSubtitle}>Chat with our support team now</Text>
                                </View>
                                <View style={styles.liveChatBadge}>
                                    <View style={styles.onlineDot} />
                                    <Text style={styles.onlineText}>Online</Text>
                                </View>
                            </View>
                        </LinearGradient>
                    </TouchableOpacity>

                    {/* Support Hours - Enhanced */}
                    <View style={styles.infoCard}>
                        <LinearGradient
                            colors={['#ffffff', '#f5f9ff']}
                            style={styles.infoGradient}
                        >
                            <View style={styles.infoHeader}>
                                <View style={styles.infoIconContainer}>
                                    <Ionicons name="time-outline" size={24} color="#eab308" />
                                </View>
                                <Text style={styles.infoTitle}>Support Hours</Text>
                            </View>

                            <View style={styles.hoursGrid}>
                                <View style={styles.hourItem}>
                                    <Text style={styles.dayText}>Monday - Friday</Text>
                                    <Text style={styles.timeText}>9:00 AM - 8:00 PM</Text>
                                </View>
                                <View style={styles.hourItem}>
                                    <Text style={styles.dayText}>Saturday</Text>
                                    <Text style={styles.timeText}>10:00 AM - 6:00 PM</Text>
                                </View>
                                <View style={styles.hourItem}>
                                    <Text style={styles.dayText}>Sunday</Text>
                                    <Text style={[styles.timeText, { color: '#4CAF50' }]}>Closed</Text>
                                </View>
                            </View>
                        </LinearGradient>
                    </View>

                    {/* Quick Help Section */}
                    <View style={styles.quickHelpSection}>
                        <Text style={styles.quickHelpTitle}>Quick Help</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.quickHelpScroll}>
                            <TouchableOpacity style={styles.quickHelpChip}>
                                <Ionicons name="key-outline" size={16} color="#eab308" />
                                <Text style={styles.quickHelpText}>Password Reset</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.quickHelpChip}>
                                <Ionicons name="card-outline" size={16} color="#eab308" />
                                <Text style={styles.quickHelpText}>Payment Issues</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.quickHelpChip}>
                                <Ionicons name="location-outline" size={16} color="#eab308" />
                                <Text style={styles.quickHelpText}>Delivery Status</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.quickHelpChip}>
                                <Ionicons name="sync-outline" size={16} color="#eab308" />
                                <Text style={styles.quickHelpText}>Refund</Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>

                    {/* Version */}
                    <View style={styles.versionContainer}>
                        <Text style={styles.version}>Version 1.0.0</Text>
                        <View style={styles.versionDivider} />
                        <Text style={styles.version}>Made with ❤️</Text>
                    </View>
                </ScrollView>
            </LinearGradient>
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
    headerRow: {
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
    notificationButton: {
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
        position: 'relative',
    },
    notificationBadge: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#FF6B6B',
        borderWidth: 2,
        borderColor: '#fff',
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
    heroIconContainer: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    heroTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: '#fff',
        marginBottom: 6,
    },
    heroSubtitle: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.9)',
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 12,
    },
    heroBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 20,
    },
    heroBadgeText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
    quickStats: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 16,
        paddingVertical: 16,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statNumber: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1a1a1a',
    },
    statLabel: {
        fontSize: 12,
        color: '#666',
        marginTop: 2,
    },
    statDivider: {
        width: 1,
        backgroundColor: '#f0f0f0',
    },
    cardsContainer: {
        marginBottom: 16,
    },
    cardWrapper: {
        marginBottom: 12,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
    },
    card: {
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.04)',
        position: 'relative',
        overflow: 'hidden',
    },
    cardContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    leftSection: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    cardIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    cardTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1a1a1a',
    },
    cardSubtitle: {
        fontSize: 12,
        color: '#666',
        marginTop: 2,
    },
    arrowContainer: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: '#f5f5f5',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardAccent: {
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        width: 4,
    },
    liveChatCard: {
        borderRadius: 16,
        marginBottom: 20,
        overflow: 'hidden',
        shadowColor: '#FF6B6B',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    liveChatGradient: {
        padding: 18,
    },
    liveChatContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    liveChatIcon: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    liveChatText: {
        flex: 1,
    },
    liveChatTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#fff',
    },
    liveChatSubtitle: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.9)',
    },
    liveChatBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        gap: 4,
    },
    onlineDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#4CAF50',
    },
    onlineText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '600',
    },
    infoCard: {
        borderRadius: 16,
        marginBottom: 20,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
    },
    infoGradient: {
        padding: 18,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.04)',
    },
    infoHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 14,
    },
    infoIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#eab30815',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    infoTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: '#1a1a1a',
    },
    hoursGrid: {
        gap: 10,
    },
    hourItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 6,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    dayText: {
        fontSize: 14,
        color: '#1a1a1a',
        fontWeight: '500',
    },
    timeText: {
        fontSize: 14,
        color: '#666',
        fontWeight: '500',
    },
    quickHelpSection: {
        marginBottom: 20,
    },
    quickHelpTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 10,
    },
    quickHelpScroll: {
        flexDirection: 'row',
    },
    quickHelpChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        marginRight: 10,
        gap: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 4,
        elevation: 2,
    },
    quickHelpText: {
        fontSize: 13,
        color: '#1a1a1a',
        fontWeight: '500',
    },
    versionContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 10,
    },
    version: {
        color: '#9CA3AF',
        fontSize: 13,
    },
    versionDivider: {
        width: 1,
        height: 16,
        backgroundColor: '#e0e0e0',
    },
});