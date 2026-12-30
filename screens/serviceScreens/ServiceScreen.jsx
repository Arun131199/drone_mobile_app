import { useTabBarSpace } from "../../navigation/FloatingTabBar";
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useRef, useState } from "react";
import {
    ActivityIndicator, Animated, BackHandler, Dimensions, FlatList, Image, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import {
    TrackedRefreshControl as RefreshControl,
    TrackedTouchableOpacity as TouchableOpacity,
} from "../../components/TrackedTouchable";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import {
    getServiceCategories,
    getServicesByCategory,
} from "../../service/serviceApi";
import { mapServiceToUI } from "../../utils/serviceMapper";
import { useTheme } from "../../contexts/ThemeContext";
import ServiceCard from "../../components/cards/ServiceCard";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const H_PADDING = 16;
const GRID_GAP = 16;

const NUM_COLUMNS = 2;
const CARD_WIDTH = (SCREEN_WIDTH - (H_PADDING * 2) - (GRID_GAP * (NUM_COLUMNS - 1))) / NUM_COLUMNS;

const CARD_ACCENTS = ["#FEF3C7", "#DBEAFE", "#DCFCE7", "#FCE7F3", "#EDE9FE"];

export default function ServiceScreen() {
    const tabBarSpace = useTabBarSpace();
    const { colors } = useTheme();
    const route = useRoute(); // 👈 Route-ஐப் பெறுகிறோம்
    const [search, setSearch] = useState("");
    const [searchFocused, setSearchFocused] = useState(false);
    const [categories, setCategories] = useState([]);
    const [categoriesLoading, setCategoriesLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [activeCategory, setActiveCategory] = useState(null);
    const [services, setServices] = useState([]);
    const [servicesLoading, setServicesLoading] = useState(false);

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const navigation = useNavigation();

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }),
            Animated.spring(slideAnim, {
                toValue: 0,
                tension: 50,
                friction: 7,
                useNativeDriver: true,
            }),
        ]).start();
    }, [fadeAnim, slideAnim]);

    const getCategoryIcon = (categoryName) => {
        const normalized = (categoryName || "").toLowerCase();
        if (normalized.includes("agri")) return "leaf";
        if (normalized.includes("video") || normalized.includes("film")) return "film";
        if (normalized.includes("survey") || normalized.includes("map")) return "map";
        if (normalized.includes("train") || normalized.includes("course")) return "school";
        if (normalized.includes("repair")) return "hammer";
        if (normalized.includes("rent")) return "calendar";
        return "grid";
    };

    const loadCategories = useCallback(async () => {
        setCategoriesLoading(true);
        try {
            const cats = await getServiceCategories();
            setCategories(Array.isArray(cats) ? cats : []);
        } catch {
            setCategories([]);
        } finally {
            setCategoriesLoading(false);
        }
    }, []);

    useEffect(() => {
        if (route.params?.reset) {
            setActiveCategory(null);
            setServices([]);
            setSearch("");
            loadCategories();
            navigation.setParams({ reset: false });
        }
    }, [loadCategories, navigation, route.params?.reset]);

    useEffect(() => {
        loadCategories();
    }, [loadCategories]);

    const onRefresh = async () => {
        setRefreshing(true);
        await loadCategories();
        setRefreshing(false);
    };

    const handleOpenCategory = async (category) => {
        setActiveCategory(category);
        setSearch("");
        setServicesLoading(true);
        try {
            const list = await getServicesByCategory(category.id);
            setServices(Array.isArray(list) ? list.map(mapServiceToUI) : []);
        } catch {
            setServices([]);
        } finally {
            setServicesLoading(false);
        }
    };

    const handleBackToCategories = useCallback(() => {
        setActiveCategory(null);
        setServices([]);
        setSearch("");
        loadCategories();
    }, [loadCategories]);

    useFocusEffect(
        useCallback(() => {
            if (!activeCategory && !search.trim()) return undefined;

            const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
                if (search.trim()) {
                    setSearch("");
                    return true;
                }
                handleBackToCategories();
                return true;
            });

            return () => subscription.remove();
        }, [activeCategory, handleBackToCategories, search])
    );

    const filteredCategories = categories.filter((cat) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
            (cat.name || "").toLowerCase().includes(q) ||
            (cat.description || "").toLowerCase().includes(q)
        );
    });

    const filteredServices = services.filter((service) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
            (service.service_name || "").toLowerCase().includes(q) ||
            (service.description || "").toLowerCase().includes(q)
        );
    });

    /* ---------------- CATEGORY GRID CARD ---------------- */
    const CategoryCard = ({ item, index }) => {
        const accent = CARD_ACCENTS[index % CARD_ACCENTS.length];
        const pressAnim = useRef(new Animated.Value(1)).current;

        const onPressIn = () => Animated.spring(pressAnim, { toValue: 0.96, useNativeDriver: true }).start();
        const onPressOut = () => Animated.spring(pressAnim, { toValue: 1, useNativeDriver: true }).start();

        return (
            <Animated.View style={{ width: CARD_WIDTH, transform: [{ scale: pressAnim }] }}>
                <TouchableOpacity
                    onPress={() => handleOpenCategory(item)}
                    onPressIn={onPressIn}
                    onPressOut={onPressOut}
                    activeOpacity={0.9}
                    style={[styles.categoryCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                >
                    <View style={styles.categoryImageWrap}>
                        {item.imageUrl ? (
                            <Image source={{ uri: item.imageUrl }} style={styles.categoryImage} />
                        ) : (
                            <View style={[styles.categoryFallback, { backgroundColor: accent }]}>
                                <Ionicons name={getCategoryIcon(item.name)} size={32} color="#B45309" />
                            </View>
                        )}
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>{item.serviceCount ?? 0}</Text>
                        </View>
                    </View>

                    <View style={styles.categoryContent}>
                        <Text style={[styles.categoryName, { color: colors.text }]} numberOfLines={1}>
                            {item.name}
                        </Text>
                        <Text style={[styles.categoryDesc, { color: colors.textSecondary }]} numberOfLines={2}>
                            {item.description || "Explore this category"}
                        </Text>
                    </View>
                </TouchableOpacity>
            </Animated.View>
        );
    };

    /* ---------------- SERVICE GRID CARD ---------------- */
    const ServiceItem = ({ item }) => {
        const rating = item.rating || 4 + Math.random() * 0.9;
        const reviewCount = Math.floor(50 + Math.random() * 200);
        const price = item.price || Math.floor(2000 + Math.random() * 15000);

        return (
            <View style={{ width: CARD_WIDTH }}>
                <ServiceCard
                    style={{ width: CARD_WIDTH }}
                    title={item.service_name}
                    image={item.primaryImageUrl}
                    bgColor={item.bgColor || "#E8F8EC"}
                    buttonColor={item.buttonColor || "#4CAF50"}
                    onPress={() => navigation.navigate("ServiceDetail", { service: item })}
                    description={item.description}
                    rating={parseFloat(rating.toFixed(1))}
                    reviewCount={reviewCount}
                    price={price}
                    item={item}
                />
            </View>
        );
    };

    return (
        <SafeAreaView edges={["top", "left", "right"]} style={[styles.container, { backgroundColor: colors.background }]}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={[styles.scrollContent, { paddingBottom: 24 + tabBarSpace }]}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#B45309" />}
            >
                {/* Header */}
                <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
                    <View style={styles.headerRow}>
                        {activeCategory && (
                            <TouchableOpacity onPress={handleBackToCategories} style={styles.backBtn} activeOpacity={0.7}>
                                <Ionicons name="arrow-back" size={20} color="#B45309" />
                            </TouchableOpacity>
                        )}
                        <View style={{ flex: 1 }}>
                            <Text style={[styles.headerTitle, { color: colors.text }]}>
                                {activeCategory ? activeCategory.name : "Service Categories"}
                            </Text>
                            <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
                                {activeCategory ? "Pick a service to see full details" : "Browse services crafted by our team"}
                            </Text>
                        </View>
                    </View>
                </Animated.View>

                {/* Search */}
                <Animated.View
                    style={[
                        styles.searchContainer,
                        {
                            backgroundColor: colors.card,
                            borderColor: searchFocused ? "#B45309" : colors.border,
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }],
                        },
                    ]}
                >
                    <Ionicons name="search" size={20} color={searchFocused ? "#B45309" : colors.textSecondary} />
                    <TextInput
                        placeholder={activeCategory ? `Search in ${activeCategory.name}...` : "Search categories..."}
                        placeholderTextColor={colors.textSecondary}
                        style={[styles.searchInput, { color: colors.text }]}
                        value={search}
                        onChangeText={setSearch}
                        returnKeyType="search"
                        onFocus={() => setSearchFocused(true)}
                        onBlur={() => setSearchFocused(false)}
                    />
                    {search.length > 0 && (
                        <TouchableOpacity onPress={() => setSearch("")} hitSlop={8}>
                            <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
                        </TouchableOpacity>
                    )}
                </Animated.View>

                {/* List Area */}
                {!activeCategory ? (
                    <Animated.View style={[styles.listSection, { opacity: fadeAnim }]}>
                        <View style={styles.sectionHeader}>
                            <Text style={[styles.sectionTitle, { color: colors.text }]}>Categories</Text>
                            <View style={styles.countBadge}>
                                <Text style={styles.countBadgeText}>{filteredCategories.length}</Text>
                            </View>
                        </View>

                        {categoriesLoading ? (
                            <ActivityIndicator size="small" color="#B45309" style={{ marginTop: 20 }} />
                        ) : filteredCategories.length > 0 ? (
                            <FlatList
                                data={filteredCategories}
                                renderItem={({ item, index }) => <CategoryCard item={item} index={index} />}
                                keyExtractor={(item) => String(item.id)}
                                numColumns={NUM_COLUMNS}
                                columnWrapperStyle={{ gap: GRID_GAP }}
                                contentContainerStyle={{ gap: GRID_GAP }}
                                showsVerticalScrollIndicator={false}
                                scrollEnabled={false}
                            />
                        ) : (
                            <Text style={{ textAlign: "center", marginTop: 20, color: colors.textSecondary }}>
                                No categories found.
                            </Text>
                        )}
                    </Animated.View>
                ) : (
                    <Animated.View style={[styles.listSection, { opacity: fadeAnim }]}>
                        <View style={styles.sectionHeader}>
                            <Text style={[styles.sectionTitle, { color: colors.text }]}>Services</Text>
                            <View style={styles.countBadge}>
                                <Text style={styles.countBadgeText}>{filteredServices.length}</Text>
                            </View>
                        </View>

                        {servicesLoading ? (
                            <ActivityIndicator size="small" color="#B45309" style={{ marginTop: 20 }} />
                        ) : filteredServices.length > 0 ? (
                            <FlatList
                                data={filteredServices}
                                renderItem={({ item }) => <ServiceItem item={item} />}
                                keyExtractor={(item) => String(item.id)}
                                numColumns={NUM_COLUMNS}
                                columnWrapperStyle={{ gap: GRID_GAP }}
                                contentContainerStyle={{ gap: GRID_GAP }}
                                showsVerticalScrollIndicator={false}
                                scrollEnabled={false}
                            />
                        ) : (
                            <Text style={{ textAlign: "center", marginTop: 20, color: colors.textSecondary }}>
                                No services in this category.
                            </Text>
                        )}
                    </Animated.View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F8FAFC" },
    scrollContent: { paddingBottom: 32 },

    /* Header & Search */
    header: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 12 },
    headerRow: { flexDirection: "row", alignItems: "center", gap: 12 },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "#FEF3C7",
        alignItems: "center",
        justifyContent: "center",
    },
    headerTitle: { fontSize: 24, fontWeight: "800", letterSpacing: -0.4 },
    headerSubtitle: { fontSize: 13, marginTop: 2 },

    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginHorizontal: 20,
        marginTop: 8,
        paddingHorizontal: 16,
        borderRadius: 16,
        height: 50,
        borderWidth: 1.5,
    },
    searchInput: { flex: 1, marginHorizontal: 10, fontSize: 15 },

    /* Section */
    listSection: { marginTop: 22, paddingHorizontal: H_PADDING },
    sectionHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 14 },
    sectionTitle: { fontSize: 20, fontWeight: "800" },
    countBadge: { backgroundColor: "#FEF3C7", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
    countBadgeText: { fontSize: 12, fontWeight: "700", color: "#B45309" },

    /* Category Grid Styles */
    categoryCard: {
        borderRadius: 16,
        borderWidth: 1,
        overflow: "hidden",
    },
    categoryImageWrap: { width: "100%", height: 110, position: "relative" },
    categoryImage: { width: "100%", height: "100%", resizeMode: "cover" },
    categoryFallback: { width: "100%", height: "100%", alignItems: "center", justifyContent: "center" },
    badge: {
        position: "absolute",
        top: 8,
        right: 8,
        backgroundColor: "rgba(17,24,39,0.75)",
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 10,
    },
    badgeText: { color: "#FFFFFF", fontSize: 11, fontWeight: "700" },
    categoryContent: { padding: 12 },
    categoryName: { fontSize: 15, fontWeight: "700", marginBottom: 4 },
    categoryDesc: { fontSize: 12, lineHeight: 16 },
});