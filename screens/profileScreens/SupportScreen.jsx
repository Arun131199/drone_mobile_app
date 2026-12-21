import { errorText } from "../../utils/errorText";
import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    Dimensions,
    Linking,
    Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "../../contexts/ThemeContext";
import { useSelector } from "react-redux";
import NotificationModal from "../../components/NotificationModal";
import { syncNotifications, getNotifications, getUnreadCount, markAllAsRead, clearNotifications } from "../../service/notificationCenter";
import TrackedTouchable from "../../components/TrackedTouchable";
import { Analytics } from "../../service/analytics";

const { width } = Dimensions.get('window');

const logContactConfirmed = (method) => {
    Analytics.logEvent("support_contact_confirmed", { method });
};

export default function SupportScreen() {
    const { colors } = useTheme();
    const navigation = useNavigation()
    const currentUser = useSelector((state) => state.auth.user);
    const [notificationModalVisible, setNotificationModalVisible] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [notificationsLoading, setNotificationsLoading] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const supportItems = [
        {
            id: 1,
            title: "Call Support",
            subtitle: "+91 93848 06206",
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
                    'Do you want to call +91 93848 06206?',
                    [
                        { text: 'Cancel', style: 'cancel' },
                        {
                            text: 'Call',
                            onPress: () => {
                                logContactConfirmed("call");
                                Linking.openURL('tel:+919384806206');
                            }
                        }
                    ]
                );
                break;
            case 'whatsapp':
                Alert.alert(
                    'WhatsApp Chat',
                    'Open WhatsApp to chat with our support team?',
                    [
                        { text: 'Cancel', style: 'cancel' },
                        {
                            text: 'Open',
                            onPress: () => {
                                logContactConfirmed("whatsapp");
                                Linking.openURL('https://wa.me/919384806206');
                            }
                        }
                    ]
                );
                break;
            case 'email':
                Alert.alert(
                    'Email Support',
                    'Send email to support@vayuratha.com?',
                    [
                        { text: 'Cancel', style: 'cancel' },
                        {
                            text: 'Send',
                            onPress: () => {
                                logContactConfirmed("email");
                                Linking.openURL('mailto:support@vayuratha.com');
                            }
                        }
                    ]
                );
                break;
            case 'faq':
                Alert.alert('FAQs', 'Redirecting to FAQ section...');
                break;
            case 'report':
                Alert.alert('Report Issue', 'Opening issue reporting form...');
                break;
            case "guide":
                navigation.navigate("UserGuide");
                break;
            default:
                break;
        }
    };

    const handleLiveChat = () => {
        const phoneNumber = "919384806206"; // country code + number, no + or spaces
        const message = "Hi Vayuratha Support Team, I need assistance regarding the Vayuratha Mobile App.";
        const url = `whatsapp://send?phone=${phoneNumber}&text=${encodeURIComponent(message)}`;

        Linking.canOpenURL(url)
            .then((supported) => {
                if (supported) {
                    logContactConfirmed("live_chat");
                    return Linking.openURL(url);
                } else {
                    // WhatsApp not installed — fallback to wa.me web link
                    logContactConfirmed("live_chat_web");
                    return Linking.openURL(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`);
                }
            })
            .catch(() => {
                Analytics.logEvent("support_contact_failed", { method: "live_chat" });
                Alert.alert("Error", "Could not open WhatsApp. Please make sure it's installed.");
            });
    };

    const handleOpenNotifications = async () => {
        setNotificationModalVisible(true);
        setNotificationsLoading(true);
        try {
            await syncNotifications(currentUser?.id);
            const list = await getNotifications();
            setNotifications(list);
            await markAllAsRead();
            setUnreadCount(0);
        } catch (error) {
            Alert.alert("Error", errorText(error, "Failed to load notifications"));
        } finally {
            setNotificationsLoading(false);
        }
    };

    const handleClearNotifications = async () => {
        await clearNotifications();
        setNotifications([]);
    };

    useEffect(() => {
        const loadUnreadCount = async () => {
            if (!currentUser?.id) return;
            await syncNotifications(currentUser.id);
            const count = await getUnreadCount();
            setUnreadCount(count);
        };
        loadUnreadCount();
    }, [currentUser?.id]);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.gradientBackground}>
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >

                    <View style={styles.headerRow}>
                        <TrackedTouchable
                            trackName="support_back_tap"
                            style={[styles.backButton, { backgroundColor: colors.card }]}
                            onPress={() => navigation.goBack()}
                        >
                            <Ionicons name="chevron-back" size={28} color={colors.text} />
                        </TrackedTouchable>
                        <Text style={[styles.headerTitle, { color: colors.text }]}>Support</Text>
                        <TrackedTouchable
                            trackName="support_notifications_tap"
                            trackParams={{ unread: unreadCount }}
                            style={[styles.notificationButton, { backgroundColor: colors.card }]}
                            onPress={handleOpenNotifications}
                        >
                            <Ionicons name="notifications-outline" size={24} color={colors.text} />
                            {unreadCount > 0 && (
                                <View style={styles.notificationBadge}>
                                    <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>
                                        {unreadCount > 9 ? "9+" : unreadCount}
                                    </Text>
                                </View>
                            )}
                        </TrackedTouchable>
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
                        </View>
                    </LinearGradient>

                    {/* Quick Stats */}
                    <View style={[styles.quickStats, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <View style={styles.statItem}>
                            <Text style={[styles.statNumber, { color: colors.text }]}>24/7</Text>
                            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Support</Text>
                        </View>
                        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                        <View style={styles.statItem}>
                            <Text style={[styles.statNumber, { color: colors.text }]}>30min</Text>
                            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Avg Response</Text>
                        </View>
                        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                    </View>

                    {/* Support Cards with Gradient */}
                    <View style={styles.cardsContainer}>
                        {supportItems.map((item) => (
                            <TrackedTouchable
                                key={item.id}
                                trackName="support_card_tap"
                                trackParams={{ action: item.action }}
                                style={styles.cardWrapper}
                                activeOpacity={0.85}
                                onPress={() => handleSupportAction(item.action)}
                            >
                                <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
                                    <View style={styles.cardContent}>
                                        <View style={styles.leftSection}>
                                            <View style={[styles.cardIcon, { backgroundColor: `${item.color}15` }]}>
                                                <Ionicons name={item.icon} size={24} color={item.color} />
                                            </View>
                                            <View style={{ flex: 1 }}>
                                                <Text style={[styles.cardTitle, { color: colors.text }]}>{item.title}</Text>
                                                <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>{item.subtitle}</Text>
                                            </View>
                                        </View>
                                        <View style={styles.arrowContainer}>
                                            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
                                        </View>
                                    </View>
                                    <View style={[styles.cardAccent, { backgroundColor: item.color }]} />
                                </View>
                            </TrackedTouchable>
                        ))}
                    </View>

                    {/* Live Chat Card */}
                    <TrackedTouchable
                        trackName="support_live_chat_tap"
                        style={styles.liveChatCard}
                        activeOpacity={0.8}
                        onPress={handleLiveChat}
                    >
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
                    </TrackedTouchable>

                    {/* Support Hours - Enhanced */}

                    {/* Version */}
                    <View style={styles.versionContainer}>
                        <Text style={[styles.version, { color: colors.textSecondary }]}>Version 1.0.0</Text>
                        <View style={[styles.versionDivider, { backgroundColor: colors.border }]} />
                        <Text style={[styles.version, { color: colors.textSecondary }]}>Made with ❤️</Text>
                    </View>
                </ScrollView>
            </View>
            <NotificationModal
                visible={notificationModalVisible}
                onClose={() => setNotificationModalVisible(false)}
                notifications={notifications}
                loading={notificationsLoading}
                onClear={handleClearNotifications}
            />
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