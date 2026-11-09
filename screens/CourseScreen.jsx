import { useState, useRef, useEffect } from "react";
import {
    ScrollView,
    Text,
    View,
    TouchableOpacity,
    StyleSheet,
    TextInput,
    StatusBar,
    Animated,
    Dimensions,
    RefreshControl,
    ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import CourseCard from "../components/cards/CourseCard";
import { useDispatch, useSelector } from "react-redux";
import { toggleWishlistItem } from "../redux/wishlistSlice";
import { useNavigation } from "@react-navigation/native";
import { getAllCourses } from "../service/courseApi";
import { mapCourseToUI } from "../utils/courseMapper";
import TrackedTouchable from "../components/TrackedTouchable";
import { Analytics } from "../service/analytics";

const { width } = Dimensions.get("window");

const clip = (value) => String(value ?? "").slice(0, 100);

const categories = [
    { id: "all", label: "All", icon: "apps" },
    { id: "drone", label: "Drone", icon: "airplane" },
    { id: "certification", label: "Certification", icon: "ribbon" },
    { id: "training", label: "Training", icon: "school" },
    { id: "workshop", label: "Workshop", icon: "construct" },
];

export default function CourseScreen() {
    const [getData, setData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [selectedCategory, _setSelectedCategory] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const debouncedSearchQuery = useDebounce(searchQuery, 400);
    const [refreshing, setRefreshing] = useState(false);
    const [viewMode, _setViewMode] = useState("grid"); // grid or list

    const currentUser = useSelector((state) => state.auth.user);
    const [coursesLoading, setCoursesLoading] = useState(true);

    const dispatch = useDispatch();
    const navigation = useNavigation();
    const wishlist = useSelector((state) => state.wishlist.items || []);
    const scrollY = useRef(new Animated.Value(0)).current;
    const flatListRef = useRef(null);
    const lastLoggedSearch = useRef("");

    const isInWishlist = (item) => {
        return wishlist.some(w => w.id === item.id);
    };

    // Debounce search input before applying filter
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

    // Filter courses based on search and category
    useEffect(() => {
        let filtered = getData;

        // Filter by category
        if (selectedCategory !== "all") {
            filtered = filtered.filter(item =>
                item.category?.toLowerCase() === selectedCategory.toLowerCase() ||
                item.tags?.includes(selectedCategory)
            );
        }

        // Filter by search
        if (debouncedSearchQuery.trim()) {
            const query = debouncedSearchQuery.toLowerCase().trim();
            filtered = filtered.filter(item =>
                item.courseName?.toLowerCase().includes(query) ||
                item.primaryTitle?.toLowerCase().includes(query) ||
                item.description?.toLowerCase().includes(query)
            );
        }

        setFilteredData(filtered);

        // Search analytics: log each distinct search term once, only after data is loaded
        const term = debouncedSearchQuery.trim().toLowerCase();
        if (!term) {
            lastLoggedSearch.current = "";
        } else if (term.length >= 2 && getData.length > 0 && lastLoggedSearch.current !== term) {
            lastLoggedSearch.current = term;
            Analytics.logSearch(clip(term));
            if (filtered.length === 0) {
                Analytics.logEvent("search_no_results", {
                    search_term: clip(term),
                    source: "courses_list",
                });
            }
        }

    }, [selectedCategory, debouncedSearchQuery, getData]);

    // Handle refresh
    const onRefresh = async () => {
        Analytics.logEvent("courses_pull_to_refresh");
        setRefreshing(true);
        await new Promise(resolve => setTimeout(resolve, 1500));
        setRefreshing(false);
    };

    // Handle wishlist toggle
    const handleWishlistToggle = (item) => {
        Analytics.logButton("wishlist_toggle", {
            section: "courses_list",
            item_type: "course",
            item_id: String(item?.id),
            action: isInWishlist(item) ? "remove" : "add",
        });
        dispatch(toggleWishlistItem(item));
    };

    useEffect(() => {
        const loadCourses = async () => {
            setCoursesLoading(true);
            try {
                const data = await getAllCourses(currentUser?.id);
                const mapped = data.map(mapCourseToUI);
                setData(mapped);
                setFilteredData(mapped);
            } catch (error) {
                console.error("Courses loading error:", error);
                Analytics.logEvent("courses_load_failed");
            } finally {
                setCoursesLoading(false);
            }
        };
        loadCourses();
    }, [currentUser?.id]);

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View style={styles.topRow}>
                    <TrackedTouchable
                        trackName="courses_back_tap"
                        style={styles.backBtn}
                        onPress={() => navigation.goBack()}
                    >
                        <Ionicons
                            name="chevron-back"
                            size={22}
                            color="#111827"
                        />
                    </TrackedTouchable>

                    <View style={{ flex: 1, marginLeft: 14 }}>
                        <Text style={styles.title}>
                            Drone Courses
                        </Text>
                        <Text style={styles.subtitle}>
                            Learn • Fly • Get Certified
                        </Text>

                    </View>
                    <TrackedTouchable
                        trackName="courses_header_wishlist_tap"
                        trackParams={{ wishlist_count: wishlist.length }}
                        style={styles.cartBtn}
                    >
                        <Ionicons
                            name="heart-outline"
                            size={22}
                            color="#eab308"
                        />
                        {
                            wishlist.length > 0 && (
                                <View style={styles.badge}>
                                    <Text style={styles.badgeText}>
                                        {wishlist.length}
                                    </Text>
                                </View>
                            )
                        }
                    </TrackedTouchable>
                </View>

                {/* Search */}
                <View style={styles.searchBar}>
                    <Ionicons
                        name="search"
                        size={20}
                        color="#94A3B8"
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Search drone courses..."
                        placeholderTextColor="#94A3B8"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    {
                        searchQuery.length > 0 && (
                            <TrackedTouchable
                                trackName="courses_search_clear_tap"
                                onPress={() => setSearchQuery("")}
                            >
                                <Ionicons
                                    name="close-circle"
                                    size={18}
                                    color="#94A3B8"
                                />
                            </TrackedTouchable>

                        )
                    }

                </View>

            </View>
            <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />
            {coursesLoading && (
                <View style={{ paddingVertical: 30, alignItems: 'center' }}>
                    <ActivityIndicator size="large" color="#eab308" />
                </View>
            )}
            <Animated.FlatList
                ref={flatListRef}
                data={filteredData}
                key={viewMode}
                keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
                numColumns={viewMode === "grid" ? 2 : 1}
                renderItem={({ item, index }) => (
                    <View style={viewMode === "grid" ? styles.gridItem : styles.listItem}>
                        <CourseCard
                            item={item}
                            courseName={item?.courseName}
                            cardImage={item?.cardImage}
                            primaryTitle={item?.primaryTitile}
                            rating={item?.rating || 4.5}
                            students={item?.students || 0}
                            price={item?.price || "₹499"}
                            duration={item?.duration || "4 weeks"}
                            isFeatured={item?.isFeatured || false}
                            isWishlisted={isInWishlist(item)}
                            onWishList={handleWishlistToggle}
                            onPress={() => {
                                console.log("Selected course:", item);
                                Analytics.logButton("course_card_tap", {
                                    section: "courses_list",
                                    item_id: String(item.id),
                                    item_name: clip(item?.courseName),
                                    position: index + 1,
                                });
                                navigation.navigate("CourseView", { data: item });
                            }}
                            isHorizontal={viewMode !== "grid"}
                        />
                    </View>
                )}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={[
                    styles.flatListContent,
                    filteredData.length === 0 && styles.emptyListContent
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
            />
        </SafeAreaView>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },

    headerContainer: {
        backgroundColor: "#FFFFFF",
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#F1F5F9",
    },

    topRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 18,
    },
    backBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: "#F3F4F6",
        justifyContent: "center",
        alignItems: "center",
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
        fontSize: 24,
        fontWeight: "700",
        color: "#111827",
    },

    ubtitle: {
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
    },

    badgeText: {
        color: "#fff",
        fontSize: 10,
        fontWeight: "700",
    },

    headerTop: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 8,
    },

    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "#F1F5F9",
        justifyContent: "center",
        alignItems: "center",
    },

    headerTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: "#0F172A",
        flex: 1,
        marginLeft: 12,
    },

    headerActions: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },

    iconButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "#F1F5F9",
        justifyContent: "center",
        alignItems: "center",
        position: "relative",
    },

    badge: {
        position: "absolute",
        top: -4,
        right: -4,
        backgroundColor: "#EF4444",
        borderRadius: 10,
        minWidth: 18,
        height: 18,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 4,
    },

    badgeText: {
        color: "#FFFFFF",
        fontSize: 10,
        fontWeight: "700",
    },

    searchContainer: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        overflow: "hidden",
    },

    searchBar: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F1F5F9",
        borderRadius: 12,
        paddingHorizontal: 14,
        height: 48,
        borderWidth: 2,
        borderColor: "transparent",
    },

    searchInput: {
        flex: 1,
        marginLeft: 10,
        fontSize: 15,
        color: "#0F172A",
        paddingVertical: 0,
    },

    categoriesContainer: {
        paddingVertical: 8,
        paddingHorizontal: 16,
    },

    categoriesContent: {
        gap: 8,
    },

    categoryButton: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: "#F1F5F9",
        marginRight: 8,
        gap: 6,
    },

    categoryButtonActive: {
        backgroundColor: "#eab308",
    },

    categoryText: {
        fontSize: 13,
        fontWeight: "500",
        color: "#64748B",
    },

    categoryTextActive: {
        color: "#FFFFFF",
    },

    resultsInfo: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 4,
    },

    resultsCount: {
        fontSize: 13,
        color: "#64748B",
        fontWeight: "500",
    },

    viewToggle: {
        flexDirection: "row",
        gap: 4,
    },

    viewButton: {
        width: 34,
        height: 34,
        borderRadius: 8,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F1F5F9",
    },

    viewButtonActive: {
        backgroundColor: "#FEF3C7",
    },

    flatListContent: {
        paddingHorizontal: 8,
        paddingBottom: 20,
    },

    emptyListContent: {
        flex: 1,
    },

    gridItem: {
        width: "50%",
        paddingHorizontal: 4,
        marginBottom: 8,
    },

    listItem: {
        paddingHorizontal: 8,
        marginBottom: 8,
        width: "100%",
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