import { Ionicons } from "@expo/vector-icons";
import { ScrollView, Text, View, StyleSheet, Dimensions } from "react-native";
import { TrackedTouchableOpacity as TouchableOpacity } from "../../components/TrackedTouchable";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from "../../contexts/ThemeContext";
const { width } = Dimensions.get('window');

const paymentMethods = [
    { id: 1, label: "Google Pay", icon: "logo-google", type: "upi", color: "#4285F4" },
    { id: 2, label: "PhonePe", icon: "phone-portrait-outline", type: "upi", color: "#5F259F" },
    { id: 3, label: "Paytm", icon: "cash-outline", type: "upi", color: "#00BAF2" },
    { id: 4, label: "MasterCard", icon: "card-outline", type: "card", color: "#EB001B" },
    { id: 5, label: "RuPay Card", icon: "card-outline", type: "card", color: "#093045" },
    { id: 6, label: "Visa Card", icon: "card-outline", type: "card", color: "#1A1F71" },
    { id: 7, label: "Net Banking", icon: "business-outline", type: "netbanking", color: "#FF6B00" },
    { id: 8, label: "Amazon Pay", icon: "logo-amazon", type: "upi", color: "#FF9900" },
    { id: 9, label: "Credit Card", icon: "card-outline", type: "card", color: "#0066B3" },
    { id: 10, label: "Debit Card", icon: "card-outline", type: "card", color: "#2C3E50" },
];

export default function PaymentMethod() {
    const navigation = useNavigation();
    const { colors } = useTheme();
    const handleBackPress = () => {
        navigation.goBack();
    };

    const getTypeLabel = (type) => {
        switch (type) {
            case 'upi': return 'UPI';
            case 'card': return 'Card';
            case 'netbanking': return 'Net Banking';
            default: return '';
        }
    };

    const getGradientColors = (type) => {
        switch (type) {
            case 'upi': return ['#eab308', '#764ba2'];
            case 'card': return ['#f093fb', '#f5576c'];
            case 'netbanking': return ['#4facfe', '#00f2fe'];
            default: return ['#eab308', '#764ba2'];
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.gradientBackground}>
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Animated Header */}
                    <View style={styles.header}>
                        <TouchableOpacity
                            style={[styles.backButton, { backgroundColor: colors.card }]}
                            onPress={handleBackPress}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="chevron-back" size={28} color={colors.text} />
                        </TouchableOpacity>
                        <View style={styles.headerTitleContainer}>
                            <Text style={[styles.headerTitle, { color: colors.text }]}>Payment Methods</Text>

                        </View>
                        <View style={{ width: 44 }} />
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
                                <Ionicons name="card-outline" size={30} color="#fff" />
                            </View>
                            <Text style={styles.heroTitle}>Secure Payments</Text>
                            <Text style={styles.heroSubtitle}>
                                Choose from {paymentMethods.length}+ payment options
                            </Text>
                            <View style={styles.heroBadge}>
                                <Ionicons name="shield-checkmark" size={16} color="#fff" />
                                <Text style={styles.heroBadgeText}>100% Secure</Text>
                            </View>
                        </View>
                    </LinearGradient>

                    {/* Payment Methods Grid - Enhanced */}
                    <View style={styles.methodsGrid}>
                        {paymentMethods.map((method) => (
                            <View
                                key={method.id}
                                style={[styles.methodCard, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}
                            >
                                <View style={[styles.iconWrapper, { backgroundColor: `${method.color}15` }]}>
                                    <Ionicons
                                        name={method.icon}
                                        size={32}
                                        color={method.color}
                                    />
                                </View>
                                <Text style={[styles.methodLabel, { color: colors.text }]}>{method.label}</Text>
                                <View style={[styles.typeBadge, { backgroundColor: `${method.color}20` }]}>
                                    <Text style={[styles.typeText, { color: method.color }]}>
                                        {getTypeLabel(method.type)}
                                    </Text>
                                </View>
                                {method.type === 'upi' && (
                                    <View style={styles.popularBadge}>
                                        <Text style={styles.popularText}>Popular</Text>
                                    </View>
                                )}
                            </View>
                        ))}
                    </View>

                    {/* Statistics Cards */}
                    <View style={styles.statsContainer}>
                        <View style={styles.statCard}>
                            <LinearGradient
                                colors={['#eab308', '#764ba2']}
                                style={styles.statGradient}
                            >
                                <Ionicons name="phone-portrait-outline" size={24} color="#fff" />
                                <Text style={styles.statNumber}>3</Text>
                                <Text style={styles.statLabel}>UPI Apps</Text>
                            </LinearGradient>
                        </View>

                        <View style={styles.statCard}>
                            <LinearGradient
                                colors={['#f093fb', '#f5576c']}
                                style={styles.statGradient}
                            >
                                <Ionicons name="card-outline" size={24} color="#fff" />
                                <Text style={styles.statNumber}>4</Text>
                                <Text style={styles.statLabel}>Cards</Text>
                            </LinearGradient>
                        </View>

                        <View style={styles.statCard}>
                            <LinearGradient
                                colors={['#4facfe', '#00f2fe']}
                                style={styles.statGradient}
                            >
                                <Ionicons name="business-outline" size={24} color="#fff" />
                                <Text style={styles.statNumber}>1</Text>
                                <Text style={styles.statLabel}>Net Banking</Text>
                            </LinearGradient>
                        </View>
                    </View>

                    {/* Trust & Security - Enhanced */}
                    <View style={[styles.trustCard, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
                        <View style={styles.trustHeader}>
                            <Ionicons name="shield-checkmark" size={28} color="#4CAF50" />
                            <Text style={[styles.trustTitle, { color: colors.text }]}>Secure & Trusted</Text>
                        </View>
                        <View style={styles.trustFeatures}>
                            <View style={styles.trustFeature}>
                                <Ionicons name="lock-closed" size={18} color="#4CAF50" />
                                <Text style={[styles.trustFeatureText, { color: colors.textSecondary }]}>256-bit Encryption</Text>
                            </View>
                            <View style={styles.trustFeature}>
                                <Ionicons name="checkmark-circle" size={18} color="#4CAF50" />
                                <Text style={[styles.trustFeatureText, { color: colors.textSecondary }]}>PCI DSS Compliant</Text>
                            </View>
                            <View style={styles.trustFeature}>
                                <Ionicons name="time" size={18} color="#4CAF50" />
                                <Text style={[styles.trustFeatureText, { color: colors.textSecondary }]}>24/7 Support</Text>
                            </View>
                        </View>
                    </View>

                    {/* Footer Note */}
                    <View style={[styles.footerNote, { backgroundColor: colors.card }]}>
                        <Ionicons name="information-circle" size={18} color="#eab308" />
                        <Text style={[styles.footerText, { color: colors.textSecondary }]}>
                            New payment methods added regularly
                        </Text>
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
        paddingBottom: 40,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 16,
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
    headerTitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: '#1a1a1a',
        letterSpacing: -0.3,
    },
    headerBadge: {
        backgroundColor: '#eab30820',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    headerBadgeText: {
        fontSize: 11,
        color: '#eab308',
        fontWeight: '600',
    },
    heroCard: {
        borderRadius: 20,
        padding: 24,
        marginBottom: 24,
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
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    heroTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#fff',
        marginBottom: 4,
    },
    heroSubtitle: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.9)',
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
    categoryTabs: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 20,
    },
    categoryTab: {
        paddingHorizontal: 18,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 4,
        elevation: 2,
    },
    activeTab: {
        backgroundColor: '#eab308',
        shadowColor: '#eab308',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    activeTabText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 13,
    },
    inactiveTabText: {
        color: '#666',
        fontWeight: '500',
        fontSize: 13,
    },
    methodsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    methodCard: {
        width: '30%',
        borderRadius: 16,
        padding: 16,
        marginBottom: 14,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.04)',
        position: 'relative',
    },
    iconWrapper: {
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    methodLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: '#1a1a1a',
        textAlign: 'center',
        marginBottom: 4,
    },
    typeBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 12,
    },
    typeText: {
        fontSize: 8,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.3,
    },
    popularBadge: {
        position: 'absolute',
        top: -4,
        right: -4,
        backgroundColor: '#FF6B6B',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 10,
    },
    popularText: {
        fontSize: 7,
        color: '#fff',
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    statCard: {
        width: '31%',
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    statGradient: {
        padding: 16,
        alignItems: 'center',
    },
    statNumber: {
        fontSize: 22,
        fontWeight: '700',
        color: '#fff',
        marginTop: 4,
    },
    statLabel: {
        fontSize: 11,
        color: 'rgba(255,255,255,0.9)',
        fontWeight: '500',
    },
    trustCard: {
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.04)',
    },
    trustHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 12,
    },
    trustTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1a1a1a',
    },
    trustFeatures: {
        gap: 8,
    },
    trustFeature: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    trustFeatureText: {
        fontSize: 13,
        color: '#555',
        fontWeight: '500',
    },
    footerNote: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 8,
    },
    footerText: {
        fontSize: 13,
        color: '#666',
        fontStyle: 'italic',
    },
});