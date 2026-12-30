import { useTabBarSpace } from "../navigation/FloatingTabBar";
import { useState, useRef, useEffect, useCallback } from "react";
import {
    Text,
    View,
    TouchableOpacity,
    StyleSheet,
    TextInput,
    StatusBar,
    Animated,
    BackHandler,
    RefreshControl,
    ActivityIndicator,
    Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import CourseCard from "../components/cards/CourseCard";
import { useDispatch, useSelector } from "react-redux";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import { getAllCourses } from "../service/courseApi";
import api from "../service/api";
import { mapCourseToUI } from "../utils/courseMapper";
import TrackedTouchable from "../components/TrackedTouchable";
import { Analytics } from "../service/analytics";
import { toggleWishlist } from "../redux/wishlistSlice";

const clip = (value) => String(value ?? "").slice(0, 100);

function useDebounce(value, delay) {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => clearTimeout(timer);
    }, [value, delay]);

    return debouncedValue;
}

const getCourseCategoryName = (course) =>
    String(
        course?.courseCategory ||
        course?.category ||
        course?.raw?.courseCategory ||
        course?.raw?.category ||
        ""
    ).trim();

const getCourseCategoryId = (course) =>
    course?.categoryId ?? course?.raw?.categoryId ?? null;

const getCategoryImage = (cat) =>
    cat?.iconUrl || cat?.imageUrl || cat?.image || null;

const buildCategoriesFromCourses = (courses) => {
    const map = new Map();
    courses.forEach((course) => {
        const name = getCourseCategoryName(course);
        if (!name) return;
        const key = name.toLowerCase();
        const catId = getCourseCategoryId(course);
        if (!map.has(key)) {
            map.set(key, {
                id: catId ?? key,
                name,
                description: "1 course",
                iconUrl: course.cardImage || course.courseImage || course.raw?.courseImage || null,
                count: 1,
            });
        } else {
            const existing = map.get(key);
            existing.count += 1;
            existing.description = `${existing.count} ${existing.count === 1 ? "course" : "courses"}`;
        }
    });
    return Array.from(map.values());
};

export default function CourseScreen() {
    const tabBarSpace = useTabBarSpace();
    const userId = useSelector((state) => state.auth.user?.id);
    const currentUser = useSelector((state) => state.auth.user);

    const [allCourses, setAllCourses] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const debouncedSearchQuery = useDebounce(searchQuery, 400);
    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(true);

    const dispatch = useDispatch();
    const navigation = useNavigation();
    const route = useRoute();
    const wishlist = useSelector((state) => state.wishlist.items || []);
    const scrollY = useRef(new Animated.Value(0)).current;
    const flatListRef = useRef(null);
    const lastLoggedSearch = useRef("");

    const isInWishlist = (item) => wishlist.some((w) => w.id === item.id);

    const loadCategoriesAndCourses = useCallback(async () => {
        setLoading(true);
        try {
            const [coursesRaw, categoriesRes] = await Promise.all([
                getAllCourses(currentUser?.id),
                api.get("v1/courses/categories").catch(() => null),
            ]);

            const mappedCourses = (Array.isArray(coursesRaw) ? coursesRaw : []).filter((c) => !c.combo || c.combo.available).map((raw) => ({
                ...mapCourseToUI(raw),
                raw,
            }));
            setAllCourses(mappedCourses);

            const apiCategories = categoriesRes?.data?.data;
            if (Array.isArray(apiCategories) && apiCategories.length > 0) {
                setCategories(
                    apiCategories.map((cat) => {
                        const catNameLower = String(cat.name || "").trim().toLowerCase();
                        const matchingCourses = mappedCourses.filter((c) => {
                            const cId = getCourseCategoryId(c);
                            const cName = getCourseCategoryName(c).toLowerCase();
                            const idMatch = cat.id != null && cId != null && String(cId) === String(cat.id);
                            const nameMatch = Boolean(catNameLower) && cName === catNameLower;
                            return idMatch || nameMatch;
                        });

                        const count = cat.courseCount ?? matchingCourses.length;
                        const resolvedImg =
                            getCategoryImage(cat) ||
                            matchingCourses[0]?.cardImage ||
                            matchingCourses[0]?.courseImage ||
                            null;

                        return {
                            id: cat.id,
                            name: cat.name,
                            description:
                                cat.description || `${count} ${count === 1 ? "course" : "courses"}`,
                            iconUrl: resolvedImg,
                            count,
                        };
                    })
                );
            } else {
                setCategories(buildCategoriesFromCourses(mappedCourses));
            }
        } catch (error) {
            console.error("Courses & categories loading error:", error);
            Analytics.logEvent("courses_load_failed");
        } finally {
            setLoading(false);
        }
    }, [currentUser?.id]);

    useEffect(() => {
        loadCategoriesAndCourses();
    }, [loadCategoriesAndCourses]);

    useEffect(() => {
        if (route.params?.reset) {
            setSelectedCategory(null);
            setSearchQuery("");
            flatListRef.current?.scrollToOffset?.({ offset: 0, animated: false });
            navigation.setParams({ reset: false });
        }
    }, [navigation, route.params?.reset]);

    const handleSelectCategory = (category) => {
        setSelectedCategory(category);
        setSearchQuery("");
        flatListRef.current?.scrollToOffset?.({ offset: 0, animated: true });
        Analytics.logEvent("course_category_select", {
            category_id: String(category.id),
            category_name: clip(category.name),
        });
    };

    const handleBackPress = useCallback(() => {
        if (selectedCategory) {
            setSelectedCategory(null);
            setSearchQuery("");
            return;
        }
        navigation.goBack();
    }, [navigation, selectedCategory]);

    useFocusEffect(
        useCallback(() => {
            if (!selectedCategory && !searchQuery.trim()) return undefined;

            const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
                if (searchQuery.trim()) {
                    setSearchQuery("");
                    return true;
                }
                setSelectedCategory(null);
                return true;
            });

            return () => subscription.remove();
        }, [searchQuery, selectedCategory])
    );

    const onRefresh = async () => {
        Analytics.logEvent("courses_pull_to_refresh");
        setRefreshing(true);
        try {
            await loadCategoriesAndCourses();
        } finally {
            setRefreshing(false);
        }
    };

    const handleWishlistToggle = (item) => {
        Analytics.logButton("wishlist_toggle", {
            section: "courses_list",
            item_type: "course",
            item_id: String(item?.id),
            action: isInWishlist(item) ? "remove" : "add",
        });
        if (!userId || !item?.id) return;
        dispatch(toggleWishlist({ userId, itemId: item.id, itemType: "course" }));
    };

    const trimmedSearch = debouncedSearchQuery.trim().toLowerCase();
    const isSearching = trimmedSearch.length > 0;

    const visibleCategories = categories.filter((cat) => {
        if (!isSearching) return true;
        return (
            cat.name?.toLowerCase().includes(trimmedSearch) ||
            cat.description?.toLowerCase().includes(trimmedSearch)
        );
    });

    const visibleCourses = allCourses.filter((item) => {
        if (selectedCategory) {
            const cId = getCourseCategoryId(item);
            const cName = getCourseCategoryName(item).toLowerCase();
            const selectedName = String(selectedCategory.name || "").trim().toLowerCase();

            const matchesById =
                selectedCategory.id != null &&
                cId != null &&
                String(cId) === String(selectedCategory.id);
            const matchesByName = Boolean(selectedName) && cName === selectedName;

            if (!matchesById && !matchesByName) return false;
        }

        if (isSearching) {
            const cName = getCourseCategoryName(item).toLowerCase();
            return (
                item.courseName?.toLowerCase().includes(trimmedSearch) ||
                item.primaryTitle?.toLowerCase().includes(trimmedSearch) ||
                item.description?.toLowerCase().includes(trimmedSearch) ||
                cName.includes(trimmedSearch)
            );
        }

        return true;
    });

    useEffect(() => {
        if (!trimmedSearch) {
            lastLoggedSearch.current = "";
        } else if (
            trimmedSearch.length >= 2 &&
            allCourses.length > 0 &&
            lastLoggedSearch.current !== trimmedSearch
        ) {
            lastLoggedSearch.current = trimmedSearch;
            Analytics.logSearch(clip(trimmedSearch));
            if (visibleCourses.length === 0 && selectedCategory) {
                Analytics.logEvent("search_no_results", {
                    search_term: clip(trimmedSearch),
                    source: "courses_category",
                });
            }
        }
    }, [trimmedSearch, allCourses.length, visibleCourses.length, selectedCategory]);

    const showCourseList = Boolean(selectedCategory) || isSearching;

    return (
        <SafeAreaView edges={["top", "left", "right"]} style={styles.container}>
            <View style={styles.header}>
                <View style={styles.topRow}>
                    <TrackedTouchable
                        trackName="courses_back_tap"
                        style={styles.backBtn}
                        onPress={handleBackPress}
                    >
                        <Ionicons name="chevron-back" size={22} color="#111827" />
                    </TrackedTouchable>

                    <View style={{ flex: 1, marginLeft: 14 }}>
                        <Text style={styles.title} numberOfLines={1}>
                            {selectedCategory ? selectedCategory.name : "Drone Courses"}
                        </Text>
                        <Text style={styles.subtitle} numberOfLines={1}>
                            {selectedCategory
                                ? `${visibleCourses.length} ${visibleCourses.length === 1 ? "course" : "courses"} in this category`
                                : "Choose a category to explore courses"}
                        </Text>
                    </View>

                    {selectedCategory && (
                        <TouchableOpacity
                            style={styles.allCategoriesPill}
                            onPress={() => {
                                setSelectedCategory(null);
                                setSearchQuery("");
                            }}
                        >
                            <Text style={styles.allCategoriesText}>Categories</Text>
                        </TouchableOpacity>
                    )}

                    <TrackedTouchable
                        trackName="courses_header_wishlist_tap"
                        trackParams={{ wishlist_count: wishlist.length }}
                        style={[styles.cartBtn, selectedCategory && { marginLeft: 8 }]}
                        onPress={() => navigation.navigate("MyWishList")}
                    >
                        <Ionicons name="heart-outline" size={22} color="#eab308" />
                        {wishlist.length > 0 && (
                            <View style={styles.badge}>
                                <Text style={styles.badgeText}>{wishlist.length}</Text>
                            </View>
                        )}
                    </TrackedTouchable>
                </View>

                <View style={styles.searchBar}>
                    <Ionicons name="search" size={20} color="#94A3B8" />
                    <TextInput
                        style={styles.input}
                        placeholder={
                            selectedCategory
                                ? `Search in ${selectedCategory.name}...`
                                : "Search categories or courses..."
                        }
                        placeholderTextColor="#94A3B8"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    {searchQuery.length > 0 && (
                        <TrackedTouchable
                            trackName="courses_search_clear_tap"
                            onPress={() => setSearchQuery("")}
                        >
                            <Ionicons name="close-circle" size={18} color="#94A3B8" />
                        </TrackedTouchable>
                    )}
                </View>
            </View>

            <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

            {loading && (
                <View style={{ paddingVertical: 30, alignItems: "center" }}>
                    <ActivityIndicator size="large" color="#eab308" />
                </View>
            )}

            {!showCourseList ? (
                <Animated.FlatList
                    ref={flatListRef}
                    key="categories-grid"
                    data={visibleCategories}
                    keyExtractor={(item, idx) => String(item.id ?? `${item.name}-${idx}`)}
                    numColumns={2}
                    columnWrapperStyle={styles.columnWrapper}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={styles.categoryCard}
                            activeOpacity={0.85}
                            onPress={() => handleSelectCategory(item)}
                        >
                            {item.iconUrl ? (
                                <Image
                                    source={{ uri: item.iconUrl }}
                                    style={styles.categoryThumb}
                                    resizeMode="cover"
                                />
                            ) : (
                                <View style={styles.categoryIconCircle}>
                                    <Ionicons name="school-outline" size={26} color="#B45309" />
                                </View>
                            )}
                            <Text style={styles.categoryTitle} numberOfLines={2}>
                                {item.name}
                            </Text>
                            <Text style={styles.categorySub} numberOfLines={2}>
                                {item.description}
                            </Text>
                            <View style={styles.exploreRow}>
                                <Text style={styles.exploreText}>View Courses</Text>
                                <Ionicons name="arrow-forward" size={14} color="#B45309" />
                            </View>
                        </TouchableOpacity>
                    )}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={[
                        styles.flatListContent,
                        { paddingBottom: 24 + tabBarSpace },
                        visibleCategories.length === 0 && styles.emptyListContent,
                    ]}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor="#eab308"
                            colors={["#eab308"]}
                        />
                    }
                    onScroll={Animated.event(
                        [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                        { useNativeDriver: true }
                    )}
                    scrollEventThrottle={16}
                    ListEmptyComponent={
                        !loading && (
                            <View style={styles.emptyState}>
                                <Ionicons name="folder-open-outline" size={64} color="#CBD5E1" />
                                <Text style={styles.emptyStateTitle}>No categories found</Text>
                                <Text style={styles.emptyStateText}>
                                    {isSearching
                                        ? "No matching categories found. Try another keyword."
                                        : "Course categories will appear here once added."}
                                </Text>
                                {isSearching && (
                                    <TouchableOpacity
                                        style={styles.clearFiltersButton}
                                        onPress={() => setSearchQuery("")}
                                    >
                                        <Text style={styles.clearFiltersText}>Clear Search</Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        )
                    }
                />
            ) : (
                <Animated.FlatList
                    ref={flatListRef}
                    key="courses-grid"
                    data={visibleCourses}
                    keyExtractor={(item, idx) => item.id?.toString() || String(idx)}
                    numColumns={2}
                    columnWrapperStyle={styles.columnWrapper}
                    renderItem={({ item, index }) => (
                        <View style={styles.gridItem}>
                            <CourseCard
                                item={item}
                                courseName={item?.courseName}
                                cardImage={item?.cardImage}
                                primaryTitle={item?.primaryTitle}
                                rating={item?.rating || 4.5}
                                students={item?.students || 0}
                                price={item?.price || "₹499"}
                                duration={item?.duration || "4 weeks"}
                                isFeatured={item?.isFeatured || false}
                                isWishlisted={isInWishlist(item)}
                                onWishList={handleWishlistToggle}
                                onPress={() => {
                                    Analytics.logButton("course_card_tap", {
                                        section: "courses_list",
                                        item_id: String(item.id),
                                        item_name: clip(item?.courseName),
                                        position: index + 1,
                                    });
                                    navigation.navigate("CourseView", { data: item });
                                }}
                                isHorizontal={false}
                            />
                        </View>
                    )}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={[
                        styles.flatListContent,
                        { paddingBottom: 24 + tabBarSpace },
                        visibleCourses.length === 0 && styles.emptyListContent,
                    ]}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor="#eab308"
                            colors={["#eab308"]}
                        />
                    }
                    onScroll={Animated.event(
                        [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                        { useNativeDriver: true }
                    )}
                    scrollEventThrottle={16}
                    ListEmptyComponent={
                        !loading && (
                            <View style={styles.emptyState}>
                                <Ionicons name="search-outline" size={64} color="#CBD5E1" />
                                <Text style={styles.emptyStateTitle}>No courses found</Text>
                                <Text style={styles.emptyStateText}>
                                    No courses available in this category or matching your search.
                                </Text>
                                <TouchableOpacity
                                    style={styles.clearFiltersButton}
                                    onPress={() => {
                                        if (searchQuery) {
                                            setSearchQuery("");
                                        } else {
                                            setSelectedCategory(null);
                                        }
                                    }}
                                >
                                    <Text style={styles.clearFiltersText}>
                                        {searchQuery ? "Clear Search" : "Back to Categories"}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        )
                    }
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },
    header: {
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#F1F5F9",
    },
    topRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 14,
    },
    backBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: "#F3F4F6",
        justifyContent: "center",
        alignItems: "center",
    },
    allCategoriesPill: {
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 20,
        backgroundColor: "#FEF3C7",
    },
    allCategoriesText: {
        fontSize: 12,
        fontWeight: "700",
        color: "#B45309",
    },
    cartBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: "#EEF2FF",
        justifyContent: "center",
        alignItems: "center",
    },
    title: {
        fontSize: 22,
        fontWeight: "700",
        color: "#111827",
    },
    subtitle: {
        fontSize: 13,
        color: "#6B7280",
        marginTop: 2,
    },
    searchBar: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F8FAFC",
        borderRadius: 16,
        paddingHorizontal: 15,
        height: 54,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },
    input: {
        flex: 1,
        marginLeft: 10,
        fontSize: 16,
        color: "#111827",
    },
    badge: {
        position: "absolute",
        top: -2,
        right: -2,
        backgroundColor: "#EF4444",
        minWidth: 18,
        height: 18,
        borderRadius: 9,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 4,
    },
    badgeText: {
        color: "#fff",
        fontSize: 10,
        fontWeight: "700",
    },
    flatListContent: {
        paddingHorizontal: 12,
        paddingBottom: 24,
        paddingTop: 12,
    },
    emptyListContent: {
        flexGrow: 1,
    },
    columnWrapper: {
        justifyContent: "space-between",
        marginBottom: 12,
    },
    categoryCard: {
        width: "48%",
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 14,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        justifyContent: "space-between",
        shadowColor: "#000",
        shadowOpacity: 0.04,
        shadowOffset: { width: 0, height: 3 },
        shadowRadius: 8,
        elevation: 2,
    },
    categoryThumb: {
        width: "100%",
        height: 84,
        borderRadius: 12,
        marginBottom: 10,
        backgroundColor: "#F3F4F6",
    },
    categoryIconCircle: {
        width: 52,
        height: 52,
        borderRadius: 16,
        backgroundColor: "#FEF3C7",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 10,
    },
    categoryTitle: {
        fontSize: 15,
        fontWeight: "700",
        color: "#111827",
    },
    categorySub: {
        fontSize: 12,
        color: "#6B7280",
        marginTop: 4,
    },
    exploreRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        marginTop: 12,
    },
    exploreText: {
        fontSize: 12,
        fontWeight: "700",
        color: "#B45309",
    },
    gridItem: {
        width: "48%",
    },
    emptyState: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 60,
        paddingHorizontal: 40,
    },
    emptyStateTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: "#0F172A",
        marginTop: 16,
        marginBottom: 8,
    },
    emptyStateText: {
        fontSize: 14,
        color: "#94A3B8",
        textAlign: "center",
        lineHeight: 20,
        marginBottom: 20,
    },
    clearFiltersButton: {
        paddingHorizontal: 24,
        paddingVertical: 12,
        backgroundColor: "#eab308",
        borderRadius: 12,
    },
    clearFiltersText: {
        color: "#FFFFFF",
        fontWeight: "600",
        fontSize: 14,
    },
});