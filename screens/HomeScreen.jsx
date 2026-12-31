import { useTabBarSpace } from "../navigation/FloatingTabBar";
import { errorText } from "../utils/errorText";
import { SafeAreaView } from "react-native-safe-area-context";
import {
    FlatList,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
    Animated,
    Dimensions,
    Image,
    ActivityIndicator,
    AppState,
    DeviceEventEmitter,
    RefreshControl,
    TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useRef, useEffect, useCallback } from "react";
import * as Location from "expo-location";
import ServiceCard from "../components/cards/ServiceCard";
import { getAllCourses, getCourseById } from "../service/courseApi";
import { mapCourseToUI } from "../utils/courseMapper";
import ProductCard from "../components/cards/ProductCard";
import NewArrivalsBanner from "../components/banner/NewArrivalsBanner";
import OfferBanner from "../components/banner/OfferBanner";
import BalanceDueCard from "../components/BalanceDueCard";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import useRefreshOnFocus from "../hooks/useRefreshOnFocus";
import { useDispatch, useSelector } from "react-redux";
import CourseCard from "../components/cards/CourseCard";
import { useTheme } from "../contexts/ThemeContext";
import { globalSearch } from "../service/searchApi";
import { getProductById } from "../service/productApi";
import { getServiceById } from "../service/serviceApi";
import { getAllServices } from "../service/serviceApi";
import { mapServiceToUI } from "../utils/serviceMapper";
import { getAllProducts, getNewArrivals } from "../service/productApi";
import { useSpeechRecognitionEvent } from "expo-speech-recognition";
import { requestSpeechPermissions, startListening, stopListening } from "../utils/voiceSearch";
import NotificationModal from "../components/NotificationModal";
import WelcomeOfferPopup from "../components/WelcomeOfferPopup";
import { syncNotifications, syncPushedNotifications, getNotifications, getUnreadCount, markAllAsRead, clearNotifications } from "../service/notificationCenter";
import TrackedTouchable from "../components/TrackedTouchable";
import { Analytics } from "../service/analytics";
import TestBannerCard from "../components/cards/TestBannerCard";
import { toggleWishlist } from "../redux/wishlistSlice";
import Toast from "../components/Toast";

const { width } = Dimensions.get("window");

const clip = (value) => String(value ?? "").slice(0, 100);

const mapProduct = (p) => {
    const hasDiscount = p.discountPrice != null && p.discountPrice < p.price;
    return {
        id: p.id,
        productId: p.productId,
        productName: p.productName,
        price: hasDiscount ? p.discountPrice : p.price,
        originalPrice: hasDiscount ? p.price : undefined,
        discount: hasDiscount ? Math.round(((p.price - p.discountPrice) / p.price) * 100) : 0,
        rating: p.averageRating || 0,
        images: p.mainImage ? [p.mainImage, ...(p.images || [])] : (p.images || []),
        videoUrl: p.videoUrl || null,
        primaryImage: p.mainImage,
        category: p.category,
        brand: p.brand,
        inStock: p.inStock,
        stock: p.stock,
        description: p.description,
        specifications: p.specifications || {},
        raw: p,
    };
};

const categoryListing = [
    {
        id: 1,
        icon: "storefront",
        name: "Store",
        description: "Drones & Spares",
        path: "Store",
        iconBg: "#FEF3C7",
        iconColor: "#D97706",
    },
    {
        id: 2,
        icon: "grid-outline",
        name: "Book a Service",
        description: "Spray · Map · Inspect",
        path: "Service",
        iconBg: "#DBEAFE",
        iconColor: "#2563EB",
    },
    {
        id: 3,
        icon: "school-outline",
        name: "Learn & Fly",
        description: "RPC & Courses",
        path: "Courses",
        iconBg: "#D1FAE5",
        iconColor: "#059669",
    },
    {
        id: 4,
        icon: "hammer-outline",
        name: "Repair a Drone",
        description: "Parts & technicians",
        path: "Repair",
        iconBg: "#FEE2E2",
        iconColor: "#DC2626",
    },
    {
        id: 5,
        icon: "briefcase-outline",
        name: "Jobs & Gigs",
        description: "Placement Support",
        path: "Jobs",
        iconBg: "#EDE9FE",
        iconColor: "#7C3AED",
    },
    {
        id: 6,
        icon: "home-outline",
        name: "Business Hub",
        description: "Rent · Bulk · Dealers",
        path: "BusinessHub",
        iconBg: "#FFEDD5",
        iconColor: "#EA580C",
    },
];

const CategoryTile = ({ item, onPress }) => {
    const scale = useRef(new Animated.Value(1)).current;

    const handlePressIn = () => {
        Animated.spring(scale, {
            toValue: 0.94,
            useNativeDriver: true,
            speed: 40,
            bounciness: 6,
        }).start();
    };

    const handlePressOut = () => {
        Animated.spring(scale, {
            toValue: 1,
            useNativeDriver: true,
            speed: 40,
            bounciness: 6,
        }).start();
    };

    return (
        <Animated.View style={[styles.categoryCardWrap, { transform: [{ scale }] }]}>
            <TouchableOpacity
                activeOpacity={0.9}
                onPress={onPress}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                style={styles.categoryCard}
            >
                <View style={[styles.categoryIconWrap, { backgroundColor: item.iconBg }]}>
                    <Ionicons name={item.icon} size={26} color={item.iconColor} />
                </View>
                <Text style={styles.categoryName} numberOfLines={1}>
                    {item.name}
                </Text>
                <Text style={styles.categoryDesc} numberOfLines={1}>
                    {item.description}
                </Text>
            </TouchableOpacity>
        </Animated.View>
    );
};

/* ---------- Section Header ---------- */
const SectionHeader = ({ title, subtitle, actionLabel, onAction, colors, isDark }) => (
    <View style={styles.sectionHeaderRow}>
        <View style={{ flex: 1 }}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
            {!!subtitle && (
                <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
                    {subtitle}
                </Text>
            )}
        </View>
        {!!actionLabel && (
            <TouchableOpacity
                onPress={onAction}
                activeOpacity={0.7}
                style={[
                    styles.viewAllButton,
                    isDark && { backgroundColor: "rgba(234,179,8,0.12)" },
                ]}
            >
                <Text style={styles.viewAllText}>{actionLabel}</Text>
                <Ionicons name="chevron-forward" size={16} color="#eab308" />
            </TouchableOpacity>
        )}
    </View>
);

export default function HomeScreen() {
    const tabBarSpace = useTabBarSpace();
    const [search, setSearch] = useState("");
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const [getServiceData, setServiceData] = useState([]);
    const [productsLoading, setProductsLoading] = useState(true);
    const navigation = useNavigation();
    const [getCourseData, setCourseData] = useState([]);
    const [_coursesLoading, setCoursesLoading] = useState(true);
    const [services, setServices] = useState([]);
    const [servicesLoading, setServicesLoading] = useState(true);
    const [newArrivals, setNewArrivals] = useState([]);
    const [newArrivalsLoading, setNewArrivalsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const { isDark, colors } = useTheme();
    const [notificationModalVisible, setNotificationModalVisible] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [notificationsLoading, setNotificationsLoading] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const [searchResults, setSearchResults] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [showSearchResults, setShowSearchResults] = useState(false);
    const [showTestSlide, setShowTestSlide] = useState(true);
    const [activePromoIndex, setActivePromoIndex] = useState(0);
    const promoCarouselRef = useRef(null);
    const user = useSelector((state) => state.auth.user);

    const [currentLocation, setCurrentLocation] = useState("Locating...");
    const [locationLoading, setLocationLoading] = useState(true);

    const firstName = user?.name?.trim().split(/\s+/)[0] || "User";
    const cartCount = useSelector((state) => state.cart.totalQuantity);
    const wishlistItems = useSelector((state) => state.wishlist.items || []);

    const fetchCurrentLocation = useCallback(async () => {
        setLocationLoading(true);
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== "granted") {
                setCurrentLocation("Location off");
                return;
            }

            const lastKnown = await Location.getLastKnownPositionAsync({});
            const position =
                lastKnown ||
                (await Location.getCurrentPositionAsync({
                    accuracy: Location.Accuracy.Balanced,
                }));

            if (!position?.coords) {
                setCurrentLocation("Location unavailable");
                return;
            }

            const places = await Location.reverseGeocodeAsync({
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
            });

            const place = places?.[0];
            if (place) {
                const area = place.district || place.subregion || place.name || "";
                const city = place.city || place.region || "";
                const formatted = [area, city]
                    .filter((part, idx, arr) => part && arr.indexOf(part) === idx)
                    .slice(0, 2)
                    .join(", ");
                setCurrentLocation(formatted || "Current Location");
            } else {
                setCurrentLocation(
                    `${position.coords.latitude.toFixed(2)}, ${position.coords.longitude.toFixed(2)}`
                );
            }
        } catch (err) {
            console.error("Location fetch error:", err);
            setCurrentLocation("Location unavailable");
        } finally {
            setLocationLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCurrentLocation();
    }, [fetchCurrentLocation]);

    useSpeechRecognitionEvent("start", () => {
        setIsListening(true);
        setTimeout(() => {
            stopListening();
        }, 12000);
    });

    useSpeechRecognitionEvent("end", () => setIsListening(false));

    useSpeechRecognitionEvent("result", (event) => {
        const transcript = event.results?.[0]?.transcript;
        if (transcript && event.isFinal) {
            setSearch(transcript);
        }
    });

    useSpeechRecognitionEvent("error", () => {
        setIsListening(false);
    });

    const dispatch = useDispatch();

    const handleVoiceSearch = async () => {
        if (isListening) {
            stopListening();
            setIsListening(false);
            return;
        }
        const granted = await requestSpeechPermissions();
        if (!granted) {
            Analytics.logEvent("voice_search_permission_denied");
            Toast.alert(
                "Not Available",
                "Voice search needs the app's development build. It'll work once that's installed — for now please type your search."
            );
            return;
        }
        startListening();
    };

    const loadUnreadCount = useCallback(async () => {
        if (!user?.id) return;
        try {
            await syncNotifications(user.id);
            const count = await getUnreadCount();
            setUnreadCount(count);
        } catch (error) {
            console.error("Home notifications loading error:", error);
        }
    }, [user?.id]);

    useEffect(() => {
        loadUnreadCount();
    }, [loadUnreadCount]);

    // keeps the bell count right after a push from the admin dashboard
    useFocusEffect(
        useCallback(() => {
            if (!user?.id) return;
            const refresh = async () => {
                await syncPushedNotifications(user.id);
                setUnreadCount(await getUnreadCount());
            };
            refresh().catch(() => { });
            const received = DeviceEventEmitter.addListener("pushReceived", () => refresh().catch(() => { }));
            const appState = AppState.addEventListener("change", (state) => {
                if (state === "active") refresh().catch(() => { });
            });
            return () => {
                received.remove();
                appState.remove();
            };
        }, [user?.id])
    );

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true,
            }),
            Animated.spring(slideAnim, {
                toValue: 0,
                tension: 50,
                friction: 7,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    useEffect(() => {
        if (!search || search.trim().length < 2) {
            setSearchResults([]);
            setShowSearchResults(false);
            return;
        }
        const timer = setTimeout(async () => {
            setSearchLoading(true);
            const term = search.trim();
            try {
                const results = await globalSearch(term);
                setSearchResults(results);
                setShowSearchResults(true);
                Analytics.logSearch(clip(term));
                if (!results || results.length === 0) {
                    Analytics.logEvent("search_no_results", { search_term: clip(term) });
                }
            } catch {
            } finally {
                setSearchLoading(false);
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [search]);

    const handleSearchResultPress = async (item) => {
        setShowSearchResults(false);
        setSearch("");
        Analytics.logEvent("search_result_tap", {
            result_type: clip(item.type),
            result_id: String(item.id),
        });
        try {
            if (item.type === "PRODUCT") {
                const product = await getProductById(item.id, user?.id);
                if (product) {
                    navigation.navigate("StoreDetail", { product: mapProduct(product) });
                }
            } else if (item.type === "SERVICE") {
                const service = await getServiceById(item.id);
                if (service) {
                    navigation.navigate("ServiceDetail", { service: mapServiceToUI(service) });
                }
            } else if (item.type === "COURSE") {
                const course = await getCourseById(item.id, user?.id);
                if (course) {
                    navigation.navigate("CourseView", { data: mapCourseToUI(course) });
                }
            }
        } catch (error) {
            Toast.alert("Error", errorText(error, "Could not open this item. Please try again."));
        }
    };

    const handleOpenNotifications = async () => {
        setNotificationModalVisible(true);
        setNotificationsLoading(true);
        try {
            await syncNotifications(user?.id);
            const list = await getNotifications();
            setNotifications(list);
            await markAllAsRead();
            setUnreadCount(0);
        } catch {
        } finally {
            setNotificationsLoading(false);
        }
    };

    const handleClearNotifications = async () => {
        await clearNotifications();
        setNotifications([]);
    };

    const loadServices = useCallback(async () => {
        setServicesLoading(true);
        try {
            const data = await getAllServices();
            setServices(data.map(mapServiceToUI));
        } catch (error) {
            console.error("Home services loading error:", error);
        } finally {
            setServicesLoading(false);
        }
    }, []);

    useEffect(() => {
        loadServices();
    }, [loadServices]);

    const handleBookNow = async () => {
        const findRemotePilotCourse = (courses) =>
            courses.find((course) =>
                course?.rpc
            );
        let course = findRemotePilotCourse(getCourseData);
        if (!course) {
            try {
                const courses = await getAllCourses(user?.id);
                course = findRemotePilotCourse(courses.map(mapCourseToUI));
            } catch (error) {
                Toast.alert(
                    "Course Unavailable",
                    errorText(error, "Unable to load the Remote Pilot Training course.")
                );
                return;
            }
        }
        if (!course) {
            Toast.alert("Course Unavailable", "Remote Pilot Training could not be found.");
            return;
        }
        navigation.navigate("CourseView", { data: course });
    };

    const shownProducts = useRef("");
    // quiet: a refresh in the background, without the loading state or an error popup
    const loadProducts = useCallback(async (quiet = false) => {
        if (!quiet) setProductsLoading(true);
        try {
            const data = await getAllProducts();
            // The same list again must not redraw the whole page
            const received = JSON.stringify(data);
            if (received !== shownProducts.current) {
                shownProducts.current = received;
                setServiceData(data.map(mapProduct));
            }
        } catch (error) {
            if (!quiet) Toast.alert(
                "Product Refresh Failed",
                errorText(error, "Unable to refresh products.")
            );
            return false;
        } finally {
            setProductsLoading(false);
        }
    }, []);

    const refreshProducts = useCallback((isFirst) => loadProducts(!isFirst), [loadProducts]);
    useRefreshOnFocus(refreshProducts, 30000);
    useFocusEffect(
        useCallback(() => {
            const appStateSubscription = AppState.addEventListener("change", (state) => {
                if (state === "active") loadProducts(true);
            });
            return () => appStateSubscription.remove();
        }, [loadProducts])
    );

    const loadCourses = useCallback(async () => {
        setCoursesLoading(true);
        try {
            const data = (await getAllCourses(user?.id)).filter((c) => !c.combo || c.combo.available);
            const sortedCourses = [...data].sort(
                (a, b) => (a.displayOrder ?? 999999) - (b.displayOrder ?? 999999)
            );
            setCourseData(sortedCourses.map(mapCourseToUI));
        } catch (error) {
            console.error("Home courses loading error:", error);
        } finally {
            setCoursesLoading(false);
        }
    }, [user?.id]);

    useEffect(() => {
        loadCourses();
    }, [loadCourses]);

    const loadNewArrivals = useCallback(async () => {
        setNewArrivalsLoading(true);
        try {
            const data = await getNewArrivals(user?.id);
            setNewArrivals(
                data.map((p) => ({
                    id: p.id,
                    productName: p.productName,
                    category: p.category,
                    price: `₹${Number(p.discountPrice ?? p.price).toLocaleString("en-IN")}`,
                    primaryImage: p.mainImage,
                    rating: p.averageRating || 0,
                    raw: p,
                }))
            );
        } catch (error) {
            console.error("Home new arrivals loading error:", error);
        } finally {
            setNewArrivalsLoading(false);
        }
    }, [user?.id]);

    useEffect(() => {
        loadNewArrivals();
    }, [loadNewArrivals]);

    const onRefresh = useCallback(async () => {
        Analytics.logEvent("home_pull_to_refresh");
        setRefreshing(true);
        try {
            await Promise.all([
                loadProducts(),
                loadServices(),
                loadCourses(),
                loadNewArrivals(),
                loadUnreadCount(),
                fetchCurrentLocation(),
            ]);
        } finally {
            setRefreshing(false);
        }
    }, [loadProducts, loadServices, loadCourses, loadNewArrivals, loadUnreadCount, fetchCurrentLocation]);

    useEffect(() => {
        if (!showTestSlide) {
            setActivePromoIndex(0);
            promoCarouselRef.current?.scrollToOffset({ offset: 0, animated: false });
        }
    }, [showTestSlide]);

    useEffect(() => {
        if (!showTestSlide) return undefined;
        const interval = setInterval(() => {
            if (!navigation.isFocused()) return; // no work for a page nobody sees
            const nextIndex = activePromoIndex === 0 ? 1 : 0;
            promoCarouselRef.current?.scrollToOffset({
                offset: nextIndex * width,
                animated: true,
            });
            setActivePromoIndex(nextIndex);
        }, 4000);
        return () => clearInterval(interval);
    }, [activePromoIndex, showTestSlide, navigation]);

    return (
        <SafeAreaView
            edges={["top", "left", "right"]}
            style={[styles.container, { backgroundColor: colors.background }]}
        >
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={[styles.scrollContent, { paddingBottom: 24 + tabBarSpace }]}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#eab308"
                        colors={["#eab308"]}
                    />
                }
            >
                {/* ---------- HEADER ---------- */}
                <View style={styles.headerBackground}>
                    <Animated.View
                        style={[
                            styles.header,
                            {
                                opacity: fadeAnim,
                                transform: [{ translateY: slideAnim }],
                            },
                        ]}
                    >
                        {/* Left: Greeting + Name + Location (stacked, full width) */}
                        <View style={{ flex: 1, marginRight: 12 }}>
                            <Text style={[styles.greeting, { color: "rgba(31,41,55,0.72)" }]}>
                                Hello, 👋
                            </Text>
                            <Text style={[styles.userName, { color: colors.text }]} numberOfLines={1}>
                                {firstName}
                            </Text>
                            <TouchableOpacity
                                style={styles.locationPill}
                                activeOpacity={0.75}
                                onPress={fetchCurrentLocation}
                            >
                                {locationLoading ? (
                                    <ActivityIndicator size={11} color="#1F2937" />
                                ) : (
                                    <Ionicons name="location-sharp" size={12} color="#1F2937" />
                                )}
                                <Text style={styles.locationText} numberOfLines={1}>
                                    {currentLocation}
                                </Text>
                                <Ionicons name="chevron-down" size={12} color="#1F2937" />
                            </TouchableOpacity>
                        </View>

                        {/* Right: Actions */}
                        <View style={styles.headerActions}>
                            <TrackedTouchable
                                trackName="home_wishlist_button_click"
                                trackParams={{ count: wishlistItems.length }}
                                style={styles.iconBtn}
                                onPress={() => navigation.navigate(user ? "MyWishList" : "Login")}
                                accessibilityLabel="Wishlist"
                            >
                                {user && wishlistItems.length > 0 && (
                                    <View style={[styles.badge, { borderColor: "#eab308" }]}>
                                        <Text style={styles.badgeText}>
                                            {wishlistItems.length > 99 ? "99+" : wishlistItems.length}
                                        </Text>
                                    </View>
                                )}
                                <Ionicons name="heart-outline" size={22} color="#1F2937" />
                            </TrackedTouchable>
                            <TrackedTouchable
                                trackName="home_cart_button_click"
                                trackParams={{ count: cartCount }}
                                style={styles.iconBtn}
                                onPress={() => navigation.navigate("Cart")}
                            >
                                {cartCount > 0 && (
                                    <View style={[styles.badge, { borderColor: "#eab308" }]}>
                                        <Text style={styles.badgeText}>
                                            {cartCount > 99 ? "99+" : cartCount}
                                        </Text>
                                    </View>
                                )}
                                <Ionicons name="cart-outline" size={22} color="#1F2937" />
                            </TrackedTouchable>
                            <TrackedTouchable
                                trackName="home_notifications_tap"
                                trackParams={{ unread: unreadCount }}
                                style={styles.iconBtn}
                                onPress={handleOpenNotifications}
                            >
                                {unreadCount > 0 && (
                                    <View style={[styles.badge, { borderColor: "#eab308" }]}>
                                        <Text style={styles.badgeText}>
                                            {unreadCount > 9 ? "9+" : unreadCount}
                                        </Text>
                                    </View>
                                )}
                                <Ionicons name="notifications-outline" size={22} color="#1F2937" />
                            </TrackedTouchable>
                            <TrackedTouchable
                                trackName="home_profile_tap"
                                trackParams={{ logged_in: user ? 1 : 0 }}
                                style={styles.profileButton}
                                onPress={() => navigation.navigate(user ? "Profile" : "Login")}
                            >
                                <View style={styles.profilePlaceholder}>
                                    {user?.profileImage ? (
                                        <Image
                                            source={{ uri: user.profileImage }}
                                            style={{ width: 40, height: 40, borderRadius: 100 }}
                                        />
                                    ) : user?.name ? (
                                        <Text style={styles.profileInitialText}>
                                            {user.name.slice(0, 2).toUpperCase()}
                                        </Text>
                                    ) : (
                                        <Ionicons name="person" size={20} color="#FFFFFF" />
                                    )}
                                </View>
                            </TrackedTouchable>
                        </View>
                    </Animated.View>

                    <View style={styles.mainHeading}>
                        <Text style={styles.mainHeadingText}>What do you need today?</Text>
                        <Text style={styles.mainHeadingSubTxt}>Drones, services, training and jobs, in one app.</Text>
                    </View>

                    {/* ---------- SEARCH BAR ---------- */}
                    <Animated.View
                        style={[
                            styles.searchContainer,
                            { backgroundColor: colors.card },
                            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
                        ]}
                    >
                        <Ionicons name="search" size={20} color={colors.textSecondary} />
                        <TextInput
                            placeholder="Search products, services, courses..."
                            placeholderTextColor={colors.textSecondary}
                            style={[styles.searchInput, { color: colors.text }]}
                            value={search}
                            onChangeText={setSearch}
                            returnKeyType="search"
                        />
                        {!!search && (
                            <TouchableOpacity onPress={() => setSearch("")} hitSlop={8}>
                                <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
                            </TouchableOpacity>
                        )}
                        <TrackedTouchable style={styles.voiceButton} onPress={handleVoiceSearch}>
                            <Ionicons
                                name={isListening ? "mic" : "mic-outline"}
                                size={20}
                                color={isListening ? "#EF4444" : "#eab308"}
                            />
                        </TrackedTouchable>
                    </Animated.View>

                    {showSearchResults && (
                        <View
                            style={[
                                styles.searchResultsContainer,
                                { backgroundColor: colors.card, borderColor: colors.border },
                            ]}
                        >
                            {searchLoading ? (
                                <ActivityIndicator size="small" color="#eab308" style={{ paddingVertical: 20 }} />
                            ) : searchResults.length > 0 ? (
                                searchResults.map((item, index) => (
                                    <TrackedTouchable
                                        key={`${item.type}-${item.id}-${index}`}
                                        style={[styles.searchResultItem, { borderBottomColor: colors.border }]}
                                        onPress={() => handleSearchResultPress(item)}
                                    >
                                        <Image
                                            source={item.image ? { uri: item.image } : undefined}
                                            style={styles.searchResultImage}
                                        />
                                        <View style={{ flex: 1, marginLeft: 12 }}>
                                            <Text
                                                style={[styles.searchResultTitle, { color: colors.text }]}
                                                numberOfLines={1}
                                            >
                                                {item.title}
                                            </Text>
                                            <Text
                                                style={[styles.searchResultSubtitle, { color: colors.textSecondary }]}
                                                numberOfLines={1}
                                            >
                                                {item.type} {item.subtitle ? `· ${item.subtitle}` : ""}
                                            </Text>
                                        </View>
                                        {item.price && (
                                            <Text style={styles.searchResultPrice}>{item.price}</Text>
                                        )}
                                    </TrackedTouchable>
                                ))
                            ) : (
                                <Text style={{ textAlign: "center", padding: 20, color: colors.textSecondary }}>
                                    No results found
                                </Text>
                            )}
                        </View>
                    )}
                </View>

                <BalanceDueCard userId={user?.id} rpcImage={getCourseData.find((c) => c.rpc)?.cardImage} refreshing={refreshing} />

                {/* ---------- HERO CAROUSEL ---------- */}
                <Animated.View
                    style={[
                        styles.promoCarousel,
                        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
                    ]}
                >
                    <FlatList
                        ref={promoCarouselRef}
                        horizontal
                        pagingEnabled
                        data={showTestSlide ? ["hero", "test"] : ["hero"]}
                        keyExtractor={(item) => item}
                        showsHorizontalScrollIndicator={false}
                        onMomentumScrollEnd={(event) => {
                            setActivePromoIndex(Math.round(event.nativeEvent.contentOffset.x / width));
                        }}
                        renderItem={({ item }) => (
                            <View style={[styles.promoSlide, { width }]}>
                                {item === "hero" ? (
                                    <View
                                        style={[
                                            styles.heroCard,
                                            { backgroundColor: colors.card, borderColor: colors.border },
                                        ]}
                                    >
                                        <View style={styles.heroBackground}>
                                            <View style={[styles.heroGradient, isDark && { opacity: 0.15 }]} />
                                        </View>
                                        <View style={styles.heroContent}>
                                            <View style={styles.textContainer}>
                                                <View style={styles.heroBadge}>
                                                    <Text style={styles.heroBadgeText}>🚀 New Program</Text>
                                                </View>
                                                <Text style={[styles.cardTitle, { color: colors.text }]}>
                                                    Become a Certified Drone Pilot
                                                </Text>
                                                <Text
                                                    style={[styles.cardDescription, { color: colors.textSecondary }]}
                                                    numberOfLines={3}
                                                >
                                                    Join our comprehensive training program and start your
                                                    career in the drone industry today.
                                                </Text>
                                                <TouchableOpacity
                                                    style={styles.registerButton}
                                                    activeOpacity={0.85}
                                                    onPress={handleBookNow}
                                                >
                                                    <Text style={styles.registerButtonText}>Register Now</Text>
                                                    <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
                                                </TouchableOpacity>
                                            </View>
                                            <View style={styles.imageContainer}>
                                                <View
                                                    style={[
                                                        styles.iconCircle,
                                                        isDark && { backgroundColor: "rgba(234,179,8,0.15)" },
                                                    ]}
                                                >
                                                    <Ionicons name="airplane" size={48} color="#eab308" />
                                                </View>
                                            </View>
                                        </View>
                                    </View>
                                ) : (
                                    <TestBannerCard onVisibilityChange={setShowTestSlide} />
                                )}
                            </View>
                        )}
                    />
                    {showTestSlide && (
                        <View style={styles.promoPagination}>
                            {[0, 1].map((index) => (
                                <View
                                    key={index}
                                    style={[styles.promoDot, index === activePromoIndex && styles.promoDotActive]}
                                />
                            ))}
                        </View>
                    )}
                </Animated.View>

                {/* ---------- OFFERS (coupons marked "Show on Home") ---------- */}
                <OfferBanner userId={user?.id} refreshing={refreshing} />

                <Animated.View style={[styles.categoryGrid, { opacity: fadeAnim }]}>
                    {categoryListing.map((item) => (
                        <CategoryTile
                            key={item.id}
                            item={item}
                            onPress={() => {
                                Analytics.logEvent("home_screen_store_button");
                                if (item.path) {
                                    if (item.path === "Service") {
                                        navigation.navigate("Service", { reset: true });
                                    } else if (item.path === "Courses") {
                                        navigation.navigate("Courses", { reset: true });
                                    } else {
                                        navigation.navigate(item.path);
                                    }
                                }
                            }}
                        />
                    ))}
                </Animated.View>

                {/* ---------- NEW ARRIVALS ---------- */}
                {!newArrivalsLoading && newArrivals.length > 0 && (
                    <View style={{ flex: 1, backgroundColor: colors.background, marginTop: 8 }}>
                        <NewArrivalsBanner
                            data={newArrivals}
                            onProductPress={(item) => {
                                Analytics.logButton("new_arrival_tap", {
                                    section: "new_arrivals",
                                    item_id: String(item.id),
                                    item_name: clip(item.productName),
                                });
                                navigation.navigate("StoreDetail", { product: mapProduct(item.raw) });
                            }}
                            autoPlay
                            autoPlayInterval={3000}
                            showDots
                            showArrow
                        />
                    </View>
                )}

                {/* ---------- PRODUCTS ---------- */}
                <Animated.View style={styles.sectionContainer}>
                    <SectionHeader
                        title="Products"
                        subtitle="Handpicked drones & gear for you"
                        actionLabel="View All"
                        onAction={() => navigation.navigate("Store")}
                        colors={colors}
                        isDark={isDark}
                    />
                    <View style={styles.listWrapper}>
                        {productsLoading && (
                            <View style={{ paddingVertical: 20, alignItems: "center" }}>
                                <ActivityIndicator size="small" color="#eab308" />
                            </View>
                        )}
                        <FlatList
                            horizontal
                            data={getServiceData}
                            showsHorizontalScrollIndicator={false}
                            keyExtractor={(item) => item.id.toString()}
                            renderItem={({ item }) => (
                                <ProductCard
                                    productName={item.productName}
                                    category={item.category}
                                    price={item.price}
                                    rating={item.rating}
                                    primaryImage={item.primaryImage}
                                    description={item.description}
                                    keyFeature={item.keyFeature}
                                    slug={item.slug}
                                    featured={false}
                                    compact
                                    onPress={() => {
                                        Analytics.logButton("product_card_tap", {
                                            section: "popular_products",
                                            item_id: String(item.id),
                                            item_name: clip(item.productName),
                                        });
                                        navigation.navigate("StoreDetail", { product: item });
                                    }}
                                    item={item}
                                />
                            )}
                            contentContainerStyle={styles.listContent}
                            snapToAlignment="start"
                            decelerationRate="fast"
                        />
                    </View>
                </Animated.View>

                {/* ---------- SERVICES ---------- */}
                <Animated.View style={[styles.section, { opacity: fadeAnim }]}>
                    <SectionHeader
                        title="Services"
                        subtitle="Professional drone services on demand"
                        actionLabel="See All"
                        onAction={() => navigation.navigate("Service")}
                        colors={colors}
                        isDark={isDark}
                    />
                    {servicesLoading && (
                        <View style={{ paddingVertical: 20, alignItems: "center" }}>
                            <ActivityIndicator size="small" color="#eab308" />
                        </View>
                    )}
                    <FlatList
                        horizontal
                        data={services}
                        showsHorizontalScrollIndicator={false}
                        keyExtractor={(item) => item.id.toString()}
                        contentContainerStyle={styles.servicesList}
                        renderItem={({ item }) => (
                            <ServiceCard
                                style={{ width: 180, marginRight: 16 }}
                                title={item.service_name}
                                image={item.primaryImageUrl}
                                bgColor={item.bgColor}
                                buttonColor={item.buttonColor}
                                onPress={() => {
                                    Analytics.logButton("service_card_tap", {
                                        section: "popular_services",
                                        item_id: String(item.id),
                                        item_name: clip(item.service_name),
                                    });
                                    navigation.navigate("ServiceDetail", { service: item });
                                }}
                                description={item.description}
                                rating={item.rating}
                                reviewCount={item.reviewCount}
                                price={item.price}
                                item={item}
                            />
                        )}
                    />
                </Animated.View>

                {/* ---------- COURSES ---------- */}
                <Animated.View style={styles.sectionContainer}>
                    <SectionHeader
                        title="Courses"
                        subtitle="Level up your drone skills"
                        actionLabel="View All"
                        onAction={() => navigation.navigate("Courses")}
                        colors={colors}
                        isDark={isDark}
                    />
                    <View style={styles.listWrapper}>
                        <FlatList
                            horizontal
                            data={getCourseData}
                            showsHorizontalScrollIndicator={false}
                            keyExtractor={(item) => item.id.toString()}
                            renderItem={({ item }) => (
                                <CourseCard
                                    item={item}
                                    courseName={item?.courseName}
                                    cardImage={item?.cardImage}
                                    primaryTitle={item?.primaryTitle}
                                    price={`${item?.price}`}
                                    rating={item?.ratings || 4.5}
                                    students={item?.students}
                                    duration={item?.duration || "4 weeks"}
                                    isFeatured={item?.isFeatured || false}
                                    isWishlisted={wishlistItems.some(
                                        (w) => w.id === item.id && w.type === "course"
                                    )}
                                    isHorizontal
                                    onWishList={(selectedItem) => {
                                        if (selectedItem) {
                                            Analytics.logButton("wishlist_toggle", {
                                                section: "popular_courses",
                                                item_type: "course",
                                                item_id: String(selectedItem.id),
                                            });
                                            if (!user?.id || !selectedItem?.id) return;
                                            dispatch(
                                                toggleWishlist({
                                                    userId: user.id,
                                                    itemId: selectedItem.id,
                                                    itemType: "course",
                                                })
                                            );
                                        }
                                    }}
                                    onPress={() => {
                                        Analytics.logButton("course_card_tap", {
                                            section: "popular_courses",
                                            item_id: String(item.id),
                                            item_name: clip(item?.courseName),
                                        });
                                        navigation.navigate("CourseView", { data: item });
                                    }}
                                />
                            )}
                        />
                    </View>
                </Animated.View>



                {/* ---------- QUICK ACTIONS ---------- */}
                <Animated.View style={[styles.quickActions, { opacity: fadeAnim }]}>
                    <View style={styles.quickActionsHeader}>
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Actions</Text>
                    </View>
                    <View style={styles.quickActionsGrid}>
                        <TrackedTouchable
                            trackName="quick_book_appointment_tap"
                            style={styles.quickActionItem}
                            onPress={() => navigation.navigate("BookAppointment")}
                        >
                            <View
                                style={[
                                    styles.quickActionIcon,
                                    { backgroundColor: isDark ? "rgba(99,102,241,0.15)" : "#EEF2FF" },
                                ]}
                            >
                                <Ionicons name="calendar" size={24} color="#6366F1" />
                            </View>
                            <Text style={[styles.quickActionText, { color: colors.textSecondary }]}>
                                Book{"\n"}Appointment
                            </Text>
                        </TrackedTouchable>
                        <TrackedTouchable
                            trackName="quick_track_order_tap"
                            style={styles.quickActionItem}
                            onPress={() => navigation.navigate("TrackOrders")}
                        >
                            <View
                                style={[
                                    styles.quickActionIcon,
                                    { backgroundColor: isDark ? "rgba(245,158,11,0.15)" : "#FEF3C7" },
                                ]}
                            >
                                <Ionicons name="time" size={24} color="#F59E0B" />
                            </View>
                            <Text style={[styles.quickActionText, { color: colors.textSecondary }]}>
                                Track{"\n"}Order
                            </Text>
                        </TrackedTouchable>
                        <TrackedTouchable
                            trackName="quick_support_tap"
                            style={styles.quickActionItem}
                            onPress={() => navigation.navigate("Support")}
                        >
                            <View
                                style={[
                                    styles.quickActionIcon,
                                    { backgroundColor: isDark ? "rgba(16,185,129,0.15)" : "#D1FAE5" },
                                ]}
                            >
                                <Ionicons name="chatbubbles" size={24} color="#10B981" />
                            </View>
                            <Text style={[styles.quickActionText, { color: colors.textSecondary }]}>
                                Support{"\n"}Center
                            </Text>
                        </TrackedTouchable>
                    </View>
                </Animated.View>

                <NotificationModal
                    visible={notificationModalVisible}
                    onClose={() => setNotificationModalVisible(false)}
                    notifications={notifications}
                    loading={notificationsLoading}
                    onClear={handleClearNotifications}
                />
                <WelcomeOfferPopup
                    userId={user?.id}
                    onExplore={(offer) => navigation.navigate(
                        offer?.appliesTo?.[0] === "PRODUCT" ? "Store" : offer?.appliesTo?.[0] === "SERVICE" ? "Service" : "Courses"
                    )}
                />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F8FAFC" },
    scrollContent: { paddingBottom: 24 },

    /* ---------- Header ---------- */
    headerBackground: {
        backgroundColor: "#eab308",
        borderBottomLeftRadius: 28,
        borderBottomRightRadius: 28,
        paddingBottom: 24,
        paddingTop: 8,
        shadowColor: "#eab308",
        shadowOpacity: 0.25,
        shadowOffset: { width: 0, height: 8 },
        shadowRadius: 16,
        elevation: 6,
        gap: 5
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        paddingHorizontal: 20,
        paddingTop: 8,
        paddingBottom: 12,
    },
    greeting: { fontSize: 13, fontWeight: "600", letterSpacing: 0.2 },
    userName: {
        fontSize: 26,
        fontWeight: "800",
        marginTop: 1,
        marginBottom: 6,
        letterSpacing: -0.6,
    },
    locationPill: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        backgroundColor: "rgba(255,255,255,0.55)",
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 14,
        alignSelf: "flex-start",
        maxWidth: 200,
    },
    locationText: {
        fontSize: 11,
        fontWeight: "700",
        color: "#1F2937",
        flexShrink: 1,
    },

    headerActions: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4 },
    iconBtn: {
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: "rgba(255,255,255,0.45)",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
    },
    badge: {
        position: "absolute",
        top: -2,
        right: -2,
        backgroundColor: "#EF4444",
        borderRadius: 10,
        minWidth: 18,
        height: 18,
        paddingHorizontal: 4,
        justifyContent: "center",
        alignItems: "center",
        zIndex: 2,
        borderWidth: 2,
    },
    badgeText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },

    profileButton: { padding: 2 },
    profilePlaceholder: {
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: "#1F2937",
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 2,
        borderColor: "rgba(255,255,255,0.65)",
    },
    profileInitialText: { color: "#FFFFFF", fontWeight: "800", fontSize: 15 },

    /* ---------- Search ---------- */
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginHorizontal: 20,
        paddingHorizontal: 16,
        borderRadius: 18,
        height: 54,
        shadowColor: "#000",
        shadowOpacity: 0.12,
        shadowOffset: { width: 0, height: 6 },
        shadowRadius: 14,
        elevation: 5,
    },
    searchInput: {
        flex: 1,
        marginHorizontal: 10,
        fontSize: 15,
        fontWeight: "400",
    },
    voiceButton: { padding: 6, marginLeft: 4 },

    searchResultsContainer: {
        marginHorizontal: 20,
        marginTop: 8,
        borderRadius: 16,
        borderWidth: 1,
        maxHeight: 320,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 4,
    },
    searchResultItem: {
        flexDirection: "row",
        alignItems: "center",
        padding: 12,
        borderBottomWidth: 1,
    },
    searchResultImage: { width: 44, height: 44, borderRadius: 12, backgroundColor: "#F3F4F6" },
    searchResultTitle: { fontSize: 14, fontWeight: "600" },
    searchResultSubtitle: { fontSize: 12, marginTop: 2 },
    searchResultPrice: { fontSize: 13, fontWeight: "700", color: "#eab308" },

    /* ---------- Hero Carousel ---------- */
    promoCarousel: { marginTop: 18, marginBottom: 20 },
    promoSlide: { justifyContent: "center" },
    promoPagination: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        marginTop: 12,
    },
    promoDot: {
        width: 7,
        height: 7,
        borderRadius: 4,
        marginHorizontal: 4,
        backgroundColor: "#CBD5E1",
    },
    promoDotActive: { width: 22, backgroundColor: "#eab308" },

    heroCard: {
        minHeight: 210,
        marginHorizontal: 20,
        borderRadius: 22,
        padding: 16,
        position: "relative",
        overflow: "hidden",
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: 8 },
        shadowRadius: 16,
        elevation: 5,
        borderWidth: 1,
    },
    heroBackground: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
    heroGradient: {
        position: "absolute",
        top: -100,
        right: -100,
        width: 220,
        height: 220,
        borderRadius: 110,
        backgroundColor: "#EEF2FF",
        opacity: 0.55,
    },
    heroContent: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    textContainer: { flex: 1, marginRight: 12 },
    heroBadge: {
        alignSelf: "flex-start",
        backgroundColor: "#FEF3C7",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
        marginBottom: 8,
    },
    heroBadgeText: { fontSize: 11, fontWeight: "700", color: "#B45309" },
    cardTitle: { fontSize: 18, fontWeight: "800", lineHeight: 23, letterSpacing: -0.3 },
    cardDescription: { marginTop: 6, fontSize: 13, lineHeight: 18 },
    registerButton: {
        marginTop: 12,
        backgroundColor: "#eab308",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 14,
        gap: 8,
        alignSelf: "flex-start",
        shadowColor: "#eab308",
        shadowOpacity: 0.35,
        shadowOffset: { width: 0, height: 6 },
        shadowRadius: 12,
        elevation: 4,
    },
    registerButtonText: { color: "#FFFFFF", fontWeight: "800", fontSize: 14 },
    imageContainer: { justifyContent: "center", alignItems: "center" },
    iconCircle: {
        width: 84,
        height: 84,
        borderRadius: 42,
        backgroundColor: "#EEF2FF",
        justifyContent: "center",
        alignItems: "center",
    },

    /* ---------- Category grid ---------- */
    categoryGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        paddingHorizontal: 16,
        marginTop: 4,
        rowGap: 12,
        columnGap: 12,
    },
    categoryCardWrap: {
        width: (width - 32 - 24) / 3,
    },
    categoryCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        paddingVertical: 16,
        paddingHorizontal: 8,
        alignItems: "center",
        justifyContent: "flex-start",
        borderWidth: 1,
        borderColor: "#F1F5F9",
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 10,
        elevation: 3,
        minHeight: 116,
    },
    categoryIconWrap: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 10,
    },
    categoryName: {
        fontSize: 12,
        fontWeight: "700",
        color: "#1F2937",
        textAlign: "center",
        lineHeight: 15,
    },
    categoryDesc: {
        fontSize: 10,
        color: "#6B7280",
        textAlign: "center",
        marginTop: 4,
        lineHeight: 13,
    },

    /* ---------- Sections ---------- */
    section: { marginTop: 28, paddingHorizontal: 20 },
    sectionContainer: { marginTop: 28, paddingHorizontal: 16 },
    sectionHeaderRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 14,
    },
    sectionTitle: { fontSize: 20, fontWeight: "800", letterSpacing: -0.3 },
    sectionSubtitle: { fontSize: 12.5, marginTop: 2, fontWeight: "400" },
    viewAllButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 2,
        paddingVertical: 7,
        paddingHorizontal: 12,
        backgroundColor: "#FFF7E6",
        borderRadius: 20,
    },
    viewAllText: { color: "#B45309", fontSize: 12.5, fontWeight: "700" },

    listWrapper: { marginHorizontal: -16, paddingHorizontal: 16 },
    listContent: { paddingRight: 16, gap: 12 },
    servicesList: { paddingTop: 6, paddingBottom: 4 },

    /* ---------- Quick Actions ---------- */
    quickActions: { marginTop: 28, paddingHorizontal: 20 },
    quickActionsHeader: { marginBottom: 14 },
    quickActionsGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 12,
        justifyContent: "space-between",
    },
    quickActionItem: {
        width: (width - 52) / 4,
        alignItems: "center",
        gap: 8,
    },
    quickActionIcon: {
        width: 56,
        height: 56,
        borderRadius: 16,
        justifyContent: "center",
        alignItems: "center",
    },
    quickActionText: {
        fontSize: 11,
        fontWeight: "600",
        textAlign: "center",
        lineHeight: 14,
    },
    mainHeading: {
        paddingHorizontal: 20,
        marginTop: -6,
        marginBottom: 14,
    },
    mainHeadingText: {
        fontSize: 18,
        fontWeight: "700",
        color: "#1F2937",
    },
    mainHeadingSubTxt: {
        fontSize: 13,
        fontWeight: "500",
        color: "rgba(31,41,55,0.72)",
        marginTop: 2,
    },
});