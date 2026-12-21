import { errorText } from "../../utils/errorText";
import { Ionicons } from "@expo/vector-icons";
import {
    ActivityIndicator, Dimensions, Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { TrackedTouchableOpacity as TouchableOpacity } from "../../components/TrackedTouchable";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import Toast from "../../components/Toast";
import { useTheme } from "../../contexts/ThemeContext";

import { getServicePackages } from "../../service/serviceApi";
import { toggleWishlist } from "../../redux/wishlistSlice";
import ServicePilotsMap from "../../screens/discoverScreen/ServicePilotsMap";

const { width } = Dimensions.get("window");

const formatINR = (amount) => {
    const num = Number(amount || 0);
    return `₹${num.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
};

export default function ServiceDetailScreens({ route }) {
    const { isDark, colors } = useTheme();
    const { service } = route.params;
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
    const userId = useSelector((state) => state.auth.user?.id);
    const wishlistItems = useSelector((state) => state.wishlist.items || []);
    const dispatch = useDispatch();

    const [packages, setPackages] = useState(
        Array.isArray(service?.packages) ? service.packages.filter((p) => p.active !== false) : []
    );
    const [selectedPackage, setSelectedPackage] = useState(
        Array.isArray(service?.packages) && service.packages.length > 0 ? service.packages[0] : null
    );
    const [loadingPackages, setLoadingPackages] = useState(false);
    const [toast, setToast] = useState({ visible: false, message: "", type: "success" });

    const isWishlisted = wishlistItems.some(
        (item) => item.id === service.id && item.type === "service"
    );

    useEffect(() => {
        let mounted = true;
        const loadPackages = async () => {
            const backendServiceId = service?.backendId || service?.id;
            if (!backendServiceId) return;
            setLoadingPackages(true);
            try {
                const list = await getServicePackages(backendServiceId, false);
                if (!mounted) return;
                const activeList = Array.isArray(list) ? list.filter((p) => p.active !== false) : [];
                setPackages(activeList);
                if (activeList.length > 0) {
                    setSelectedPackage((prev) => prev || activeList[0]);
                }
            } catch {
                // Keep initial packages if fetch fails
            } finally {
                if (mounted) setLoadingPackages(false);
            }
        };
        loadPackages();
        return () => {
            mounted = false;
        };
    }, [service]);

    const handleBookNow = () => {
        const payload = {
            serviceDetail: service,
            selectedPackage,
        };

        if (isLoggedIn) {
            navigation.navigate("ServiceBooking", payload);
        } else {
            navigation.navigate("Login", {
                returnTo: "ServiceBooking",
                ...payload,
            });
        }
    };

    const handleWishlistToggle = async () => {
        if (!userId) {
            navigation.navigate("Login");
            return;
        }

        try {
            await dispatch(
                toggleWishlist({
                    userId,
                    itemId: service.id,
                    itemType: "service",
                })
            ).unwrap();
            setToast({
                visible: true,
                message: isWishlisted ? "Removed from wishlist" : "Added to wishlist",
                type: "success",
            });
        } catch (error) {
            setToast({
                visible: true,
                message: errorText(error, "Unable to update wishlist"),
                type: "error",
            });
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Header */}
                <View style={[styles.headerContainer, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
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
                    <View style={{ width: 40 }} />
                </View>

                {/* Image Section */}
                <View style={styles.imageContainer}>
                    <Image
                        source={
                            typeof service.primaryImageUrl === "string"
                                ? { uri: service.primaryImageUrl }
                                : service.primaryImageUrl
                        }
                        style={styles.mainImage}
                        resizeMode="cover"
                    />
                    <View style={styles.imageBadge}>
                        <Text style={styles.badgeText}>Popular</Text>
                    </View>
                </View>

                {/* Urban Company Style Package Selection */}
                <View style={styles.sectionContainer}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Select a package</Text>
                    <Text style={[styles.subCaption, { color: colors.textSecondary }]}>
                        Choose the option that fits your requirement
                    </Text>

                    {loadingPackages ? (
                        <ActivityIndicator size="small" color="#1E3A8A" style={{ marginVertical: 12 }} />
                    ) : packages.length > 0 ? (
                        <View style={styles.packageList}>
                            {packages.map((pkg) => {
                                const isSelected = selectedPackage?.id === pkg.id;
                                return (
                                    <TouchableOpacity
                                        key={pkg.id}
                                        activeOpacity={0.8}
                                        onPress={() => setSelectedPackage(pkg)}
                                        style={[
                                            styles.packageCard,
                                            {
                                                backgroundColor: isSelected
                                                    ? isDark
                                                        ? "rgba(30, 58, 138, 0.25)"
                                                        : "#EEF2FF"
                                                    : colors.card,
                                                borderColor: isSelected ? "#1E3A8A" : colors.border,
                                            },
                                        ]}
                                    >
                                        <View style={styles.packageLeft}>
                                            <View
                                                style={[
                                                    styles.radioOuter,
                                                    { borderColor: isSelected ? "#1E3A8A" : colors.textSecondary },
                                                ]}
                                            >
                                                {isSelected && <View style={styles.radioInner} />}
                                            </View>
                                            <View style={{ flex: 1 }}>
                                                <Text style={[styles.packageName, { color: colors.text }]}>{pkg.name}</Text>
                                                {(pkg.description || pkg.durationMinutes) && (
                                                    <Text style={[styles.packageMeta, { color: colors.textSecondary }]} numberOfLines={2}>
                                                        {[
                                                            pkg.durationMinutes ? `~${pkg.durationMinutes} mins` : null,
                                                            pkg.description || null,
                                                        ]
                                                            .filter(Boolean)
                                                            .join(" • ")}
                                                    </Text>
                                                )}
                                            </View>
                                        </View>
                                        <Text style={[styles.packagePrice, { color: "#1E3A8A" }]}>
                                            {formatINR(pkg.price)}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    ) : (
                        <View style={[styles.emptyPackageBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
                            <Text style={[styles.packageMeta, { color: colors.textSecondary }]}>
                                Standard service booking available
                            </Text>
                        </View>
                    )}
                </View>

                {/* Description Section */}
                <View style={styles.sectionContainer}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>About</Text>
                    <Text style={[styles.descriptionText, { backgroundColor: colors.card, color: colors.textSecondary }]}>
                        {service.description}
                    </Text>
                </View>
                <ServicePilotsMap
                    serviceId={service?.backendId || service?.id}
                    serviceName={service.service_name}
                    colors={colors}
                    isDark={isDark}
                />

                {/* Use Cases Section */}
                {Array.isArray(service.useCases) && service.useCases.length > 0 && (
                    <View style={styles.sectionContainer}>
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>Use Cases</Text>
                        <View style={[styles.useCasesGrid, { backgroundColor: colors.card }]}>
                            {service.useCases.map((item) => (
                                <View key={item.id} style={[styles.useCaseItem, { borderBottomColor: colors.border }]}>
                                    <View
                                        style={[
                                            styles.useCaseIcon,
                                            { backgroundColor: isDark ? "rgba(234,179,8,0.15)" : "#eef2ff" },
                                        ]}
                                    >
                                        <Ionicons name="checkmark-circle" size={20} color="#eab308" />
                                    </View>
                                    <Text style={[styles.useCaseText, { color: colors.text }]}>{item.describe}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                )}

                <View style={{ height: 100 + insets.bottom }} />
            </ScrollView>

            {/* Bottom Action Bar */}
            <View
                style={[
                    styles.bottomBar,
                    {
                        backgroundColor: colors.card,
                        borderTopColor: colors.border,
                        paddingBottom: Math.max(insets.bottom, 12),
                    },
                ]}
            >
                <TouchableOpacity
                    style={[styles.wishlistButton, { backgroundColor: colors.background, borderColor: colors.border }]}
                    onPress={handleWishlistToggle}
                    activeOpacity={0.7}
                >
                    <Ionicons
                        name={isWishlisted ? "heart" : "heart-outline"}
                        size={24}
                        color={isWishlisted ? "#EF4444" : colors.text}
                    />
                </TouchableOpacity>

                {selectedPackage && (
                    <View style={styles.selectedSummary}>
                        <Text style={[styles.selectedLabel, { color: colors.textSecondary }]} numberOfLines={1}>
                            {selectedPackage.name}
                        </Text>
                        <Text style={[styles.selectedPrice, { color: colors.text }]}>
                            {formatINR(selectedPackage.price)}
                        </Text>
                    </View>
                )}

                <TouchableOpacity style={styles.bookButton} onPress={handleBookNow} activeOpacity={0.8}>
                    <LinearGradient
                        colors={["#eab308", "#eab308"]}
                        style={styles.bookButtonGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                    >
                        <Text style={styles.bookButtonText}>
                            {selectedPackage ? `Book • ${formatINR(selectedPackage.price)}` : "Book Now"}
                        </Text>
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
    container: { flex: 1, backgroundColor: "#f8f9fe" },
    scrollContent: { paddingBottom: 20 },
    headerContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingVertical: 14,
        borderBottomWidth: 1,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: "center",
        alignItems: "center",
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: "700",
        flex: 1,
        marginHorizontal: 12,
        textAlign: "center",
    },
    imageContainer: {
        marginHorizontal: 20,
        marginTop: 16,
        borderRadius: 16,
        overflow: "hidden",
        position: "relative",
    },
    mainImage: { width: width - 40, height: 220 },
    imageBadge: {
        position: "absolute",
        top: 14,
        right: 14,
        backgroundColor: "#eab308",
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 20,
    },
    badgeText: { color: "#fff", fontSize: 12, fontWeight: "700" },
    sectionContainer: { marginTop: 20, paddingHorizontal: 20 },
    sectionTitle: { fontSize: 19, fontWeight: "700", marginBottom: 4 },
    subCaption: { fontSize: 13, marginBottom: 12 },
    packageList: { gap: 10 },
    packageCard: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 14,
        borderRadius: 14,
        borderWidth: 1.5,
    },
    packageLeft: { flexDirection: "row", alignItems: "center", flex: 1, gap: 12, paddingRight: 10 },
    radioOuter: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        alignItems: "center",
        justifyContent: "center",
    },
    radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: "#1E3A8A" },
    packageName: { fontSize: 15, fontWeight: "700" },
    packageMeta: { fontSize: 12, marginTop: 2 },
    packagePrice: { fontSize: 16, fontWeight: "800" },
    emptyPackageBox: { padding: 14, borderRadius: 12, borderWidth: 1 },
    descriptionText: { fontSize: 15, lineHeight: 23, padding: 16, borderRadius: 12 },
    useCasesGrid: { borderRadius: 12, padding: 16 },
    useCaseItem: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 10,
        borderBottomWidth: 1,
    },
    useCaseIcon: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: "center",
        alignItems: "center",
        marginRight: 12,
    },
    useCaseText: { fontSize: 15, flex: 1, lineHeight: 22 },
    bottomBar: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingTop: 12,
        borderTopWidth: 1,
        gap: 10,
    },
    wishlistButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 1,
    },
    selectedSummary: { minWidth: 76 },
    selectedLabel: { fontSize: 11, fontWeight: "600" },
    selectedPrice: { fontSize: 16, fontWeight: "800" },
    bookButton: { flex: 1, height: 50, borderRadius: 25, overflow: "hidden" },
    bookButtonGradient: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
    },
    bookButtonText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});