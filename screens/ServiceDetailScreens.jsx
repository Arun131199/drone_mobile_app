import { Ionicons } from "@expo/vector-icons";
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, Dimensions } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { useState } from "react";
import { addToCart } from "../redux/cartSlice";
import Toast from "../components/Toast";

import { useTheme } from "../contexts/ThemeContext";

const { width } = Dimensions.get('window');

export default function ServiceDetailScreens({ route }) {
    const { isDark, colors } = useTheme();
    const { service } = route.params;
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
    const dispatch = useDispatch();
    const [toast, setToast] = useState({ visible: false, message: "", type: "success" });

    const handleBookNow = () => {
        if (isLoggedIn) {
            navigation.navigate("ServiceBooking", {
                serviceDetail: service,
            });
        } else {
            navigation.navigate("Login", {
                returnTo: "ServiceBooking",
                serviceDetail: service,
            });
        }
    };

    const handleAddToCart = () => {
        dispatch(addToCart({
            id: service.id,
            name: service.service_name,
            price: service.price || 0,
            images: service.primaryImageUrl ? [service.primaryImageUrl] : [],
            quantity: 1,
        }));

        setToast({ visible: true, message: "Added successfully to cart", type: "success" });
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                <View style={[styles.headerContainer, { backgroundColor: colors.background }]}>
                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        style={[styles.backButton, { backgroundColor: colors.card }]}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="chevron-back" size={24} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>
                        {service.service_name}
                    </Text>
                </View>

                {/* Image Section */}
                <View style={styles.imageContainer}>
                    <Image
                        source={typeof service.primaryImageUrl === "string" ? { uri: service.primaryImageUrl } : service.primaryImageUrl}
                        style={styles.mainImage}
                        resizeMode="cover"
                    />
                    <View style={styles.imageBadge}>
                        <Text style={styles.badgeText}>Popular</Text>
                    </View>
                </View>

                {/* Description Section */}
                <View style={styles.sectionContainer}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>About</Text>
                    <Text style={[styles.descriptionText, { backgroundColor: colors.card, color: colors.textSecondary }]}>
                        {service.description}
                    </Text>
                </View>

                {/* Use Cases Section */}
                <View style={styles.sectionContainer}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Use Cases</Text>
                    <View style={[styles.useCasesGrid, { backgroundColor: colors.card }]}>
                        {service.useCases.map((item) => (
                            <View key={item.id} style={[styles.useCaseItem, { borderBottomColor: colors.border }]}>
                                <View style={[styles.useCaseIcon, { backgroundColor: isDark ? 'rgba(234,179,8,0.15)' : '#eef2ff' }]}>
                                    <Ionicons name="checkmark-circle" size={20} color="#eab308" />
                                </View>
                                <Text style={[styles.useCaseText, { color: colors.text }]}>{item.describe}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Comparison Section */}
                {service.Comparison && service.Comparison.length > 0 && (
                    <View style={styles.sectionContainer}>
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>Specifications</Text>
                        {service.Comparison.map((comparison) => (
                            <View key={comparison.id} style={[styles.comparisonCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                                <View style={styles.comparisonHeader}>
                                    <Ionicons name="options-outline" size={22} color="#eab308" />
                                    <Text style={[styles.comparisonTitle, { color: colors.text }]}>
                                        {comparison.catregory}
                                    </Text>
                                </View>
                                <View style={styles.comparisonList}>
                                    {comparison.value.map((item, index) => (
                                        <View key={index} style={styles.comparisonItem}>
                                            <View style={[styles.bulletPoint, { backgroundColor: '#eab308' }]} />
                                            <Text style={[styles.comparisonText, { color: colors.textSecondary }]}>{item}</Text>
                                        </View>
                                    ))}
                                </View>
                            </View>
                        ))}
                    </View>
                )}

                {/* Bottom Spacer for Action Button */}
                <View style={{ height: 100 + insets.bottom }} />
            </ScrollView>

            {/* Bottom Action Bar */}
            <View
                style={[
                    styles.bottomBar,
                    {
                        backgroundColor: colors.card,
                        borderTopColor: colors.border,
                        bottom: 0,
                        paddingBottom: Math.max(insets.bottom, 12),
                    },
                ]}
            >
                <TouchableOpacity
                    style={[styles.cartButton, { backgroundColor: colors.background, borderColor: colors.border }]}
                    onPress={handleAddToCart}
                    activeOpacity={0.7}
                >
                    <Ionicons name="cart-outline" size={24} color={colors.text} />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.bookButton}
                    onPress={handleBookNow}
                    activeOpacity={0.8}
                >
                    <LinearGradient
                        colors={['#eab308', '#eab308']}
                        style={styles.bookButtonGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                    >
                        <Text style={styles.bookButtonText}>Book Now</Text>
                        <Ionicons name="arrow-forward" size={20} color="#fff" />
                    </LinearGradient>
                </TouchableOpacity>
            </View>
            <Toast
                visible={toast.visible}
                message={toast.message}
                type={toast.type}
                onHide={() => setToast((prev) => ({ ...prev, visible: false }))}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f8f9fe",
    },
    scrollContent: {
        paddingBottom: 20,
    },
    headerContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: "#fff",
        borderBottomWidth: 1,
        borderBottomColor: "#f0f0f5",
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "#f8f9fe",
        justifyContent: "center",
        alignItems: "center",
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#1a1a2e",
        flex: 1,
        marginHorizontal: 12,
        textAlign: "center",
    },
    shareButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "#f8f9fe",
        justifyContent: "center",
        alignItems: "center",
    },
    imageContainer: {
        marginHorizontal: 20,
        marginTop: 20,
        borderRadius: 16,
        overflow: "hidden",
        position: "relative",
        backgroundColor: "#fff",
        shadowColor: "#eab308",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 6,
    },
    mainImage: {
        width: width - 40,
        height: 240,
        backgroundColor: "#eef2ff",
    },
    imageBadge: {
        position: "absolute",
        top: 16,
        right: 16,
        backgroundColor: "#eab308",
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 20,
        shadowColor: "#eab308",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 3,
    },
    badgeText: {
        color: "#fff",
        fontSize: 12,
        fontWeight: "600",
        letterSpacing: 0.5,
    },
    sectionContainer: {
        marginTop: 24,
        paddingHorizontal: 20,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: "#1a1a2e",
        marginBottom: 12,
        letterSpacing: -0.3,
    },
    descriptionText: {
        fontSize: 15,
        lineHeight: 24,
        color: "#4a4a6a",
        backgroundColor: "#fff",
        padding: 16,
        borderRadius: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    useCasesGrid: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    useCaseItem: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: "#f0f0f5",
    },
    useCaseItemLast: {
        borderBottomWidth: 0,
    },
    useCaseIcon: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: "#eef2ff",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 12,
    },
    useCaseText: {
        fontSize: 15,
        color: "#2a2a4a",
        flex: 1,
        lineHeight: 22,
    },
    comparisonCard: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    comparisonHeader: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 12,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#f0f0f5",
    },
    comparisonTitle: {
        fontSize: 16,
        fontWeight: "600",
        color: "#1a1a2e",
        marginLeft: 10,
    },
    comparisonList: {
        marginLeft: 4,
    },
    comparisonItem: {
        flexDirection: "row",
        alignItems: "flex-start",
        marginBottom: 8,
    },
    bulletPoint: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: "#eab308",
        marginTop: 8,
        marginRight: 12,
    },
    comparisonText: {
        fontSize: 14,
        color: "#4a4a6a",
        flex: 1,
        lineHeight: 22,
    },
    bottomBar: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingTop: 12,
        backgroundColor: "#fff",
        borderTopWidth: 1,
        borderTopColor: "#f0f0f5",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.06,
        shadowRadius: 10,
        elevation: 10,
    },
    cartButton: {
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: "#f8f9fe",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 12,
        borderWidth: 1,
        borderColor: "#eef2ff",
    },
    bookButton: {
        flex: 1,
        height: 52,
        borderRadius: 26,
        overflow: "hidden",
    },
    bookButtonGradient: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
    },
    bookButtonText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "600",
        letterSpacing: 0.5,
    },
});